import { ICommonObject, INode, INodeData, INodeParams } from '../../../../src/Interface'

class OHLCV implements INode {
    label: string
    name: string
    version: number
    type: string
    icon: string
    category: string
    description: string
    baseClasses: string[]
    inputs: INodeParams[]

    constructor() {
        this.label = 'OHLCV Data'
        this.name = 'ohlcv'
        this.version = 1.0
        this.type = 'OHLCV'
        this.icon = 'ohlcv.svg'
        this.category = 'Trading'
        this.description = 'Get candlestick data (Open, High, Low, Close, Volume) for technical analysis'
        this.baseClasses = [this.type, 'MarketData']
        this.inputs = [
            {
                label: 'Exchange',
                name: 'exchange',
                type: 'Exchange',
                description: 'Connected exchange instance'
            },
            {
                label: 'Symbol',
                name: 'symbol',
                type: 'string',
                placeholder: 'BTC/USDT',
                description: 'Trading pair or stock code'
            },
            {
                label: 'Timeframe',
                name: 'timeframe',
                type: 'options',
                options: [
                    { label: '1 minute', name: '1m' },
                    { label: '5 minutes', name: '5m' },
                    { label: '15 minutes', name: '15m' },
                    { label: '30 minutes', name: '30m' },
                    { label: '1 hour', name: '1h' },
                    { label: '4 hours', name: '4h' },
                    { label: '1 day', name: '1d' },
                    { label: '1 week', name: '1w' },
                    { label: '1 month', name: '1M' }
                ],
                default: '1h',
                description: 'Candlestick timeframe'
            },
            {
                label: 'Limit',
                name: 'limit',
                type: 'number',
                default: 100,
                optional: true,
                description: 'Number of candles to fetch (default: 100)'
            }
        ]
    }

    async init(nodeData: INodeData, _: string, options: ICommonObject): Promise<any> {
        const exchangeData = nodeData.inputs?.exchange as any
        const symbol = nodeData.inputs?.symbol as string
        const timeframe = nodeData.inputs?.timeframe as string
        const limit = nodeData.inputs?.limit as number || 100

        if (!exchangeData || !symbol) {
            throw new Error('Exchange and Symbol are required')
        }

        return {
            getOHLCV: async () => {
                return this.fetchOHLCV(exchangeData, symbol, timeframe, limit)
            },
            symbol,
            timeframe,
            exchangeName: exchangeData.exchangeName
        }
    }

    async run(nodeData: INodeData, input: string, options: ICommonObject): Promise<string | ICommonObject> {
        const exchangeData = nodeData.inputs?.exchange as any
        const symbol = nodeData.inputs?.symbol as string
        const timeframe = nodeData.inputs?.timeframe as string
        const limit = nodeData.inputs?.limit as number || 100

        if (!exchangeData || !symbol) {
            throw new Error('Exchange and Symbol are required')
        }

        try {
            const candles = await this.fetchOHLCV(exchangeData, symbol, timeframe, limit)

            // Calculate technical indicators
            const closes = candles.map(c => c.close)
            const currentPrice = closes[closes.length - 1]
            const previousPrice = closes[closes.length - 2]
            const priceChange = currentPrice - previousPrice
            const priceChangePercent = (priceChange / previousPrice) * 100

            // Calculate average volume
            const avgVolume = candles.reduce((sum, c) => sum + c.volume, 0) / candles.length

            return {
                symbol,
                timeframe,
                exchange: exchangeData.exchangeName,
                candles,
                candleCount: candles.length,
                latestCandle: candles[candles.length - 1],
                currentPrice,
                priceChange,
                priceChangePercent,
                averageVolume: avgVolume,
                summary: `${symbol} ${timeframe}: ${candles.length} candles, Current: $${currentPrice.toFixed(2)} (${priceChangePercent >= 0 ? '+' : ''}${priceChangePercent.toFixed(2)}%)`
            }
        } catch (error: any) {
            throw new Error(`Failed to fetch OHLCV data: ${error.message}`)
        }
    }

    private async fetchOHLCV(exchangeData: any, symbol: string, timeframe: string, limit: number): Promise<any[]> {
        // Check if it's a crypto exchange (CCXT)
        if (exchangeData.exchange) {
            const exchange = exchangeData.exchange
            const ohlcv = await exchange.fetchOHLCV(symbol, timeframe, undefined, limit)

            // Convert to standard format
            return ohlcv.map((candle: any[]) => ({
                timestamp: candle[0],
                datetime: new Date(candle[0]).toISOString(),
                open: candle[1],
                high: candle[2],
                low: candle[3],
                close: candle[4],
                volume: candle[5]
            }))
        }
        // Korea Investment (Stock) - Note: KIS doesn't provide direct OHLCV, would need daily chart API
        else if (exchangeData.client) {
            throw new Error('OHLCV data for Korea Investment stocks is not yet implemented')
        }

        throw new Error('Unsupported exchange type')
    }
}

module.exports = { nodeClass: OHLCV }
