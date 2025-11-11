import { ICommonObject, INode, INodeData, INodeParams } from '../../../../src/Interface'

class TradingAgent implements INode {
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
        this.label = 'Trading Agent'
        this.name = 'tradingAgent'
        this.version = 1.0
        this.type = 'TradingAgent'
        this.icon = 'trading-agent.svg'
        this.category = 'Trading'
        this.description = 'AI-powered trading agent that analyzes market data and makes trading decisions'
        this.baseClasses = [this.type, 'Agent']
        this.inputs = [
            {
                label: 'Chat Model',
                name: 'model',
                type: 'BaseChatModel',
                description: 'LLM model for decision making'
            },
            {
                label: 'Market Data',
                name: 'marketData',
                type: 'MarketData',
                description: 'Market price or OHLCV data'
            },
            {
                label: 'Trading Strategy',
                name: 'strategy',
                type: 'string',
                rows: 10,
                placeholder: `You are a professional cryptocurrency trader. Analyze the market data and decide:
- Action: BUY, SELL, or HOLD
- Reasoning: Explain your decision
- Confidence: 0-100%
- Risk Level: LOW, MEDIUM, HIGH

Consider:
- Price trends and momentum
- Support and resistance levels
- Volume patterns
- Risk management principles`,
                description: 'Trading strategy prompt for the AI'
            },
            {
                label: 'Risk Tolerance',
                name: 'riskTolerance',
                type: 'options',
                options: [
                    { label: 'Conservative', name: 'conservative' },
                    { label: 'Moderate', name: 'moderate' },
                    { label: 'Aggressive', name: 'aggressive' }
                ],
                default: 'moderate',
                optional: true
            },
            {
                label: 'Max Position Size (%)',
                name: 'maxPositionSize',
                type: 'number',
                default: 10,
                optional: true,
                description: 'Maximum % of portfolio to use per trade'
            }
        ]
    }

    async init(nodeData: INodeData, _: string, options: ICommonObject): Promise<any> {
        const model = nodeData.inputs?.model
        const marketData = nodeData.inputs?.marketData
        const strategy = nodeData.inputs?.strategy as string
        const riskTolerance = nodeData.inputs?.riskTolerance as string || 'moderate'
        const maxPositionSize = nodeData.inputs?.maxPositionSize as number || 10

        if (!model) {
            throw new Error('Chat Model is required')
        }

        return {
            model,
            marketData,
            strategy,
            riskTolerance,
            maxPositionSize
        }
    }

    async run(nodeData: INodeData, input: string, options: ICommonObject): Promise<string | ICommonObject> {
        const model = nodeData.inputs?.model as any
        const marketData = nodeData.inputs?.marketData as any
        const strategy = nodeData.inputs?.strategy as string
        const riskTolerance = nodeData.inputs?.riskTolerance as string || 'moderate'
        const maxPositionSize = nodeData.inputs?.maxPositionSize as number || 10

        if (!model) {
            throw new Error('Chat Model is required')
        }

        try {
            // Get current market data
            let marketInfo = ''
            if (marketData) {
                if (typeof marketData.getPrice === 'function') {
                    const priceData = await marketData.getPrice()
                    marketInfo = JSON.stringify(priceData, null, 2)
                } else if (typeof marketData.getOHLCV === 'function') {
                    const ohlcvData = await marketData.getOHLCV()
                    // Get last 10 candles for context
                    const recentCandles = ohlcvData.candles.slice(-10)
                    marketInfo = JSON.stringify({
                        symbol: ohlcvData.symbol,
                        timeframe: ohlcvData.timeframe,
                        currentPrice: ohlcvData.currentPrice,
                        priceChange: ohlcvData.priceChange,
                        priceChangePercent: ohlcvData.priceChangePercent,
                        recentCandles
                    }, null, 2)
                }
            }

            // Build prompt
            const fullPrompt = `${strategy}

Risk Tolerance: ${riskTolerance.toUpperCase()}
Max Position Size: ${maxPositionSize}%

Current Market Data:
${marketInfo || 'No market data provided'}

${input || 'Analyze the market and provide a trading decision.'}

Provide your response in the following JSON format:
{
  "action": "BUY" | "SELL" | "HOLD",
  "reasoning": "Your detailed analysis",
  "confidence": 0-100,
  "riskLevel": "LOW" | "MEDIUM" | "HIGH",
  "suggestedAmount": "Suggested position size as % of portfolio",
  "stopLoss": "Suggested stop loss price (optional)",
  "takeProfit": "Suggested take profit price (optional)"
}`

            // Call LLM
            const response = await model.invoke(fullPrompt)

            // Parse response
            let decision: any
            try {
                // Try to extract JSON from response
                const content = response.content || response.text || response
                const jsonMatch = content.match(/\{[\s\S]*\}/)
                if (jsonMatch) {
                    decision = JSON.parse(jsonMatch[0])
                } else {
                    // If no JSON, create structured response from text
                    decision = {
                        action: content.includes('BUY') ? 'BUY' : content.includes('SELL') ? 'SELL' : 'HOLD',
                        reasoning: content,
                        confidence: 50,
                        riskLevel: riskTolerance.toUpperCase()
                    }
                }
            } catch (parseError) {
                decision = {
                    action: 'HOLD',
                    reasoning: response.content || response.text || response,
                    confidence: 0,
                    riskLevel: 'UNKNOWN'
                }
            }

            return {
                success: true,
                decision: decision.action,
                action: decision.action,
                reasoning: decision.reasoning,
                confidence: decision.confidence,
                riskLevel: decision.riskLevel,
                suggestedAmount: decision.suggestedAmount,
                stopLoss: decision.stopLoss,
                takeProfit: decision.takeProfit,
                timestamp: Date.now(),
                marketData: marketInfo,
                summary: `Decision: ${decision.action} | Confidence: ${decision.confidence}% | Risk: ${decision.riskLevel}\n\nReasoning: ${decision.reasoning}`
            }
        } catch (error: any) {
            return {
                success: false,
                error: error.message,
                decision: 'HOLD',
                reasoning: `Error occurred: ${error.message}`,
                confidence: 0
            }
        }
    }
}

module.exports = { nodeClass: TradingAgent }
