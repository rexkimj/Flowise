import { ICommonObject, INode, INodeData, INodeParams } from '../../../../src/Interface'

class MarketPrice implements INode {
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
        this.label = 'Market Price'
        this.name = 'marketPrice'
        this.version = 1.0
        this.type = 'MarketPrice'
        this.icon = 'market-price.svg'
        this.category = 'Trading'
        this.description = 'Get current market price for a trading pair or stock'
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
                placeholder: 'BTC/USDT or 005930 (Samsung)',
                description: 'Trading pair (crypto) or stock code (stock)'
            }
        ]
    }

    async init(nodeData: INodeData, _: string, options: ICommonObject): Promise<any> {
        const exchangeData = nodeData.inputs?.exchange as any
        const symbol = nodeData.inputs?.symbol as string

        if (!exchangeData || !symbol) {
            throw new Error('Exchange and Symbol are required')
        }

        // Return price fetcher function
        return {
            getPrice: async () => {
                return this.fetchPrice(exchangeData, symbol)
            },
            symbol,
            exchangeName: exchangeData.exchangeName
        }
    }

    async run(nodeData: INodeData, input: string, options: ICommonObject): Promise<string | ICommonObject> {
        const exchangeData = nodeData.inputs?.exchange as any
        const symbol = nodeData.inputs?.symbol as string

        if (!exchangeData || !symbol) {
            throw new Error('Exchange and Symbol are required')
        }

        try {
            const priceData = await this.fetchPrice(exchangeData, symbol)

            return {
                symbol,
                exchange: exchangeData.exchangeName,
                currentPrice: priceData.price,
                timestamp: priceData.timestamp,
                change24h: priceData.change24h,
                volume24h: priceData.volume24h,
                high24h: priceData.high24h,
                low24h: priceData.low24h,
                bid: priceData.bid,
                ask: priceData.ask,
                spread: priceData.spread,
                formatted: `${symbol}: $${priceData.price.toFixed(2)} (${priceData.change24h >= 0 ? '+' : ''}${priceData.change24h.toFixed(2)}%)`
            }
        } catch (error: any) {
            throw new Error(`Failed to fetch price: ${error.message}`)
        }
    }

    private async fetchPrice(exchangeData: any, symbol: string): Promise<any> {
        // Check if it's a crypto exchange (CCXT)
        if (exchangeData.exchange) {
            const exchange = exchangeData.exchange
            const ticker = await exchange.fetchTicker(symbol)

            return {
                price: ticker.last,
                timestamp: ticker.timestamp,
                change24h: ticker.percentage || 0,
                volume24h: ticker.quoteVolume || ticker.baseVolume,
                high24h: ticker.high,
                low24h: ticker.low,
                bid: ticker.bid,
                ask: ticker.ask,
                spread: ticker.ask && ticker.bid ? ((ticker.ask - ticker.bid) / ticker.bid * 100) : 0
            }
        }
        // Korea Investment (Stock)
        else if (exchangeData.getCurrentPrice) {
            const priceData = await exchangeData.getCurrentPrice(symbol)
            const output = priceData.output

            return {
                price: parseFloat(output.stck_prpr || output.prpr),
                timestamp: Date.now(),
                change24h: parseFloat(output.prdy_ctrt || output.rate),
                volume24h: parseFloat(output.acml_vol || output.vol),
                high24h: parseFloat(output.stck_hgpr || output.high),
                low24h: parseFloat(output.stck_lwpr || output.low),
                bid: parseFloat(output.stck_sdpr || output.sdpr),
                ask: parseFloat(output.stck_mxpr || output.mxpr),
                spread: 0
            }
        }

        throw new Error('Unsupported exchange type')
    }
}

module.exports = { nodeClass: MarketPrice }
