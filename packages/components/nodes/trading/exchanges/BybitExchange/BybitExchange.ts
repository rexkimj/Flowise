import { ICommonObject, INode, INodeData, INodeParams } from '../../../../src/Interface'
import { getCredentialData, getCredentialParam } from '../../../../src/utils'

class BybitExchange implements INode {
    label: string
    name: string
    version: number
    type: string
    icon: string
    category: string
    description: string
    baseClasses: string[]
    credential: INodeParams
    inputs: INodeParams[]

    constructor() {
        this.label = 'Bybit Exchange'
        this.name = 'bybitExchange'
        this.version = 1.0
        this.type = 'BybitExchange'
        this.icon = 'bybit.svg'
        this.category = 'Trading'
        this.description = 'Connect to Bybit cryptocurrency exchange'
        this.baseClasses = [this.type, 'CryptoExchange', 'Exchange']
        this.credential = {
            label: 'Connect Credential',
            name: 'credential',
            type: 'credential',
            credentialNames: ['bybitApi']
        }
        this.inputs = [
            {
                label: 'Exchange Type',
                name: 'exchangeType',
                type: 'options',
                options: [
                    {
                        label: 'Spot',
                        name: 'spot',
                        description: 'Spot trading (regular buy/sell)'
                    },
                    {
                        label: 'Linear (USDT)',
                        name: 'linear',
                        description: 'USDT-margined perpetual contracts'
                    },
                    {
                        label: 'Inverse',
                        name: 'inverse',
                        description: 'Coin-margined perpetual contracts'
                    }
                ],
                default: 'spot'
            },
            {
                label: 'Enable Rate Limit',
                name: 'enableRateLimit',
                type: 'boolean',
                default: true,
                optional: true,
                description: 'Automatically throttle requests to respect exchange limits'
            },
            {
                label: 'Timeout (ms)',
                name: 'timeout',
                type: 'number',
                default: 30000,
                optional: true,
                description: 'Request timeout in milliseconds'
            }
        ]
    }

    async init(nodeData: INodeData, _: string, options: ICommonObject): Promise<any> {
        const exchangeType = nodeData.inputs?.exchangeType as string
        const enableRateLimit = nodeData.inputs?.enableRateLimit as boolean
        const timeout = nodeData.inputs?.timeout as number

        // Get credential data
        const credentialData = await getCredentialData(nodeData.credential ?? '', options)
        const apiKey = getCredentialParam('apiKey', credentialData, nodeData)
        const apiSecret = getCredentialParam('apiSecret', credentialData, nodeData)
        const testnet = getCredentialParam('testnet', credentialData, nodeData, false)

        // Dynamically import ccxt
        const ccxt = await import('ccxt')

        // Initialize exchange
        const exchangeOptions: any = {
            apiKey,
            secret: apiSecret,
            enableRateLimit: enableRateLimit ?? true,
            timeout: timeout ?? 30000
        }

        // Set options
        exchangeOptions.options = {
            defaultType: exchangeType
        }

        // Set testnet if enabled
        if (testnet) {
            exchangeOptions.options.testnet = true
        }

        const exchange = new ccxt.bybit(exchangeOptions)

        // Load markets
        await exchange.loadMarkets()

        // Return exchange instance with metadata
        return {
            exchange,
            exchangeName: 'Bybit',
            exchangeType,
            testnet,
            markets: exchange.markets,
            symbols: exchange.symbols
        }
    }
}

module.exports = { nodeClass: BybitExchange }
