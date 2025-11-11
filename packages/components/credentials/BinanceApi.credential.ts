import { INodeParams, INodeCredential } from '../src/Interface'

class BinanceApi implements INodeCredential {
    label: string
    name: string
    version: number
    description: string
    inputs: INodeParams[]

    constructor() {
        this.label = 'Binance API'
        this.name = 'binanceApi'
        this.version = 1.0
        this.description = 'Binance cryptocurrency exchange API credentials'
        this.inputs = [
            {
                label: 'API Key',
                name: 'apiKey',
                type: 'password',
                placeholder: 'Enter your Binance API Key'
            },
            {
                label: 'API Secret',
                name: 'apiSecret',
                type: 'password',
                placeholder: 'Enter your Binance API Secret'
            },
            {
                label: 'Use Testnet',
                name: 'testnet',
                type: 'boolean',
                optional: true,
                default: false,
                description: 'Use Binance Testnet for testing purposes'
            }
        ]
    }
}

module.exports = { credClass: BinanceApi }
