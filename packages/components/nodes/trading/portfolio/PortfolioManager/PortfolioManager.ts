import { ICommonObject, INode, INodeData, INodeParams } from '../../../../src/Interface'

class PortfolioManager implements INode {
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
        this.label = 'Portfolio Manager'
        this.name = 'portfolioManager'
        this.version = 1.0
        this.type = 'PortfolioManager'
        this.icon = 'portfolio.svg'
        this.category = 'Trading'
        this.description = 'Manage and track portfolio positions across multiple exchanges'
        this.baseClasses = [this.type]
        this.inputs = [
            {
                label: 'Exchanges',
                name: 'exchanges',
                type: 'Exchange',
                list: true,
                description: 'Connected exchange instances'
            }
        ]
    }

    async init(nodeData: INodeData, _: string, options: ICommonObject): Promise<any> {
        const exchanges = nodeData.inputs?.exchanges as any[]

        if (!exchanges || exchanges.length === 0) {
            throw new Error('At least one exchange is required')
        }

        return {
            getPortfolio: async () => {
                return this.fetchPortfolio(exchanges)
            },
            exchanges
        }
    }

    async run(nodeData: INodeData, input: string, options: ICommonObject): Promise<string | ICommonObject> {
        const exchanges = nodeData.inputs?.exchanges as any[]

        if (!exchanges || exchanges.length === 0) {
            throw new Error('At least one exchange is required')
        }

        try {
            const portfolio = await this.fetchPortfolio(exchanges)

            return {
                success: true,
                totalValue: portfolio.totalValue,
                positions: portfolio.positions,
                exchangeCount: exchanges.length,
                positionCount: portfolio.positions.length,
                summary: `Portfolio: $${portfolio.totalValue.toFixed(2)} across ${portfolio.positions.length} positions on ${exchanges.length} exchanges`
            }
        } catch (error: any) {
            return {
                success: false,
                error: error.message
            }
        }
    }

    private async fetchPortfolio(exchanges: any[]): Promise<any> {
        const positions: any[] = []
        let totalValue = 0

        for (const exchangeData of exchanges) {
            try {
                // CCXT exchange
                if (exchangeData.exchange) {
                    const exchange = exchangeData.exchange
                    const balance = await exchange.fetchBalance()

                    // Get positions
                    for (const [currency, amount] of Object.entries(balance.total)) {
                        if ((amount as number) > 0) {
                            let valueUSD = 0
                            try {
                                if (currency !== 'USD' && currency !== 'USDT') {
                                    const ticker = await exchange.fetchTicker(`${currency}/USDT`)
                                    valueUSD = (amount as number) * ticker.last
                                } else {
                                    valueUSD = amount as number
                                }
                            } catch (e) {
                                valueUSD = 0
                            }

                            positions.push({
                                exchange: exchangeData.exchangeName,
                                currency,
                                amount,
                                valueUSD,
                                type: exchangeData.exchangeType
                            })

                            totalValue += valueUSD
                        }
                    }
                }
                // Korea Investment
                else if (exchangeData.getBalance) {
                    const balanceData = await exchangeData.getBalance()
                    // Parse KIS balance data
                    // This would need proper implementation based on API response structure
                }
            } catch (error: any) {
                console.error(`Error fetching portfolio from ${exchangeData.exchangeName}:`, error.message)
            }
        }

        return {
            totalValue,
            positions,
            timestamp: Date.now()
        }
    }
}

module.exports = { nodeClass: PortfolioManager }
