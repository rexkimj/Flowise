import { ICommonObject, INode, INodeData, INodeParams } from '../../../../src/Interface'
import { getCredentialData, getCredentialParam } from '../../../../src/utils'

class BinanceExchange implements INode {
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
        this.label = 'Binance Exchange'
        this.name = 'binanceExchange'
        this.version = 1.0
        this.type = 'BinanceExchange'
        this.icon = 'binance.svg'
        this.category = 'Trading'
        this.description = 'Connect to Binance cryptocurrency exchange'
        this.baseClasses = [this.type, 'CryptoExchange', 'Exchange']
        this.credential = {
            label: 'Connect Credential',
            name: 'credential',
            type: 'credential',
            credentialNames: ['binanceApi']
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
                        label: 'Futures (USDⓈ-M)',
                        name: 'future',
                        description: 'USDT-margined futures trading'
                    },
                    {
                        label: 'Futures (COIN-M)',
                        name: 'delivery',
                        description: 'Coin-margined futures trading'
                    },
                    {
                        label: 'Margin',
                        name: 'margin',
                        description: 'Margin trading'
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

        // Set testnet if enabled
        if (testnet) {
            exchangeOptions.options = {
                defaultType: exchangeType,
                testnet: true
            }
            // Testnet URLs
            if (exchangeType === 'spot') {
                exchangeOptions.urls = {
                    api: {
                        public: 'https://testnet.binance.vision/api',
                        private: 'https://testnet.binance.vision/api'
                    }
                }
            } else if (exchangeType === 'future') {
                exchangeOptions.urls = {
                    api: {
                        public: 'https://testnet.binancefuture.com/fapi',
                        private: 'https://testnet.binancefuture.com/fapi'
                    }
                }
            }
        } else {
            exchangeOptions.options = {
                defaultType: exchangeType
            }
        }

        const exchange = new ccxt.binance(exchangeOptions)

        // Load markets
        await exchange.loadMarkets()

        // Return exchange instance with metadata
        return {
            exchange,
            exchangeName: 'Binance',
            exchangeType,
            testnet,
            markets: exchange.markets,
            symbols: exchange.symbols
        }
    }
}

module.exports = { nodeClass: BinanceExchange }
