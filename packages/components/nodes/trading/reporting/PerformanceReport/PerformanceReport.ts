import { ICommonObject, INode, INodeData, INodeParams } from '../../../../src/Interface'

class PerformanceReport implements INode {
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
        this.label = 'Performance Report'
        this.name = 'performanceReport'
        this.version = 1.0
        this.type = 'PerformanceReport'
        this.icon = 'report.svg'
        this.category = 'Trading'
        this.description = 'Generate trading performance reports and metrics'
        this.baseClasses = [this.type]
        this.inputs = [
            {
                label: 'Portfolio',
                name: 'portfolio',
                type: 'PortfolioManager',
                description: 'Portfolio manager instance',
                optional: true
            },
            {
                label: 'Initial Capital',
                name: 'initialCapital',
                type: 'number',
                placeholder: '10000',
                description: 'Starting capital for ROI calculation'
            }
        ]
    }

    async init(nodeData: INodeData, _: string, options: ICommonObject): Promise<any> {
        const portfolio = nodeData.inputs?.portfolio as any
        const initialCapital = nodeData.inputs?.initialCapital as number

        return {
            generateReport: async () => {
                return this.createReport(portfolio, initialCapital)
            }
        }
    }

    async run(nodeData: INodeData, input: string, options: ICommonObject): Promise<string | ICommonObject> {
        const portfolio = nodeData.inputs?.portfolio as any
        const initialCapital = nodeData.inputs?.initialCapital as number

        if (!initialCapital) {
            throw new Error('Initial Capital is required')
        }

        try {
            const report = await this.createReport(portfolio, initialCapital)

            return {
                success: true,
                report,
                summary: `Performance Report:\n- Current Value: $${report.currentValue.toFixed(2)}\n- Total Return: ${report.totalReturn.toFixed(2)}%\n- P&L: $${report.profitLoss.toFixed(2)}\n- ROI: ${report.roi.toFixed(2)}%`
            }
        } catch (error: any) {
            return {
                success: false,
                error: error.message
            }
        }
    }

    private async createReport(portfolio: any, initialCapital: number): Promise<any> {
        let currentValue = initialCapital

        // Get current portfolio value if portfolio manager provided
        if (portfolio && portfolio.getPortfolio) {
            const portfolioData = await portfolio.getPortfolio()
            currentValue = portfolioData.totalValue
        }

        // Calculate metrics
        const profitLoss = currentValue - initialCapital
        const totalReturn = (profitLoss / initialCapital) * 100
        const roi = totalReturn

        return {
            initialCapital,
            currentValue,
            profitLoss,
            totalReturn,
            roi,
            timestamp: Date.now(),
            date: new Date().toISOString(),
            metrics: {
                winRate: 0, // Would need trade history
                profitFactor: 0,
                sharpeRatio: 0,
                maxDrawdown: 0,
                totalTrades: 0
            }
        }
    }
}

module.exports = { nodeClass: PerformanceReport }
