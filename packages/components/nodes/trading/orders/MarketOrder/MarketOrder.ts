import { ICommonObject, INode, INodeData, INodeParams } from '../../../../src/Interface'

class MarketOrder implements INode {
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
        this.label = 'Market Order'
        this.name = 'marketOrder'
        this.version = 1.0
        this.type = 'MarketOrder'
        this.icon = 'market-order.svg'
        this.category = 'Trading'
        this.description = 'Execute market buy/sell order at current market price'
        this.baseClasses = [this.type, 'Order', 'Tool']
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
                label: 'Side',
                name: 'side',
                type: 'options',
                options: [
                    { label: 'Buy', name: 'buy' },
                    { label: 'Sell', name: 'sell' }
                ],
                default: 'buy'
            },
            {
                label: 'Amount',
                name: 'amount',
                type: 'number',
                placeholder: '0.001',
                description: 'Order amount (quantity)'
            },
            {
                label: 'Position Side (Futures Only)',
                name: 'positionSide',
                type: 'options',
                options: [
                    { label: 'Long', name: 'long' },
                    { label: 'Short', name: 'short' }
                ],
                optional: true,
                description: 'For futures trading only'
            },
            {
                label: 'Dry Run',
                name: 'dryRun',
                type: 'boolean',
                default: true,
                optional: true,
                description: 'Test mode - do not execute real orders'
            }
        ]
    }

    async init(nodeData: INodeData, _: string, options: ICommonObject): Promise<any> {
        const exchangeData = nodeData.inputs?.exchange as any
        const symbol = nodeData.inputs?.symbol as string
        const side = nodeData.inputs?.side as 'buy' | 'sell'
        const amount = nodeData.inputs?.amount as number
        const positionSide = nodeData.inputs?.positionSide as string
        const dryRun = nodeData.inputs?.dryRun !== false // Default true for safety

        if (!exchangeData || !symbol || !amount) {
            throw new Error('Exchange, Symbol, and Amount are required')
        }

        return {
            createOrder: async () => {
                return this.executeOrder(exchangeData, symbol, side, amount, positionSide, dryRun)
            },
            symbol,
            side,
            amount,
            dryRun
        }
    }

    async run(nodeData: INodeData, input: string, options: ICommonObject): Promise<string | ICommonObject> {
        const exchangeData = nodeData.inputs?.exchange as any
        const symbol = nodeData.inputs?.symbol as string
        const side = nodeData.inputs?.side as 'buy' | 'sell'
        const amount = nodeData.inputs?.amount as number
        const positionSide = nodeData.inputs?.positionSide as string
        const dryRun = nodeData.inputs?.dryRun !== false

        if (!exchangeData || !symbol || !amount) {
            throw new Error('Exchange, Symbol, and Amount are required')
        }

        try {
            const orderResult = await this.executeOrder(exchangeData, symbol, side, amount, positionSide, dryRun)

            return {
                success: true,
                orderId: orderResult.orderId,
                symbol,
                side,
                amount,
                price: orderResult.price,
                cost: orderResult.cost,
                status: orderResult.status,
                timestamp: orderResult.timestamp,
                dryRun,
                message: dryRun
                    ? `[DRY RUN] Would ${side} ${amount} ${symbol} at market price`
                    : `Successfully ${side === 'buy' ? 'bought' : 'sold'} ${amount} ${symbol} at $${orderResult.price}`
            }
        } catch (error: any) {
            return {
                success: false,
                error: error.message,
                symbol,
                side,
                amount,
                dryRun
            }
        }
    }

    private async executeOrder(
        exchangeData: any,
        symbol: string,
        side: 'buy' | 'sell',
        amount: number,
        positionSide?: string,
        dryRun: boolean = true
    ): Promise<any> {
        // Dry run mode - simulate order
        if (dryRun) {
            return {
                orderId: `DRYRUN-${Date.now()}`,
                symbol,
                side,
                amount,
                price: 0,
                cost: 0,
                status: 'simulated',
                timestamp: Date.now(),
                info: { message: 'Dry run - no real order executed' }
            }
        }

        // Real order execution
        // Check if it's a crypto exchange (CCXT)
        if (exchangeData.exchange) {
            const exchange = exchangeData.exchange

            // For futures, set position side
            const params: any = {}
            if (positionSide && exchangeData.exchangeType !== 'spot') {
                params.positionSide = positionSide.toUpperCase()
            }

            const order = await exchange.createMarketOrder(symbol, side, amount, params)

            return {
                orderId: order.id,
                symbol: order.symbol,
                side: order.side,
                amount: order.amount,
                price: order.average || order.price,
                cost: order.cost,
                status: order.status,
                timestamp: order.timestamp,
                info: order.info
            }
        }
        // Korea Investment (Stock)
        else if (exchangeData.createOrder) {
            const result = await exchangeData.createOrder(symbol, side, amount)

            return {
                orderId: result.output?.ODNO || result.output?.ORD_NO,
                symbol,
                side,
                amount,
                price: 0, // Market order doesn't have price
                cost: 0,
                status: result.rt_cd === '0' ? 'filled' : 'failed',
                timestamp: Date.now(),
                info: result
            }
        }

        throw new Error('Unsupported exchange type')
    }
}

module.exports = { nodeClass: MarketOrder }
