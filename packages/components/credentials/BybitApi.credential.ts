import { INodeParams, INodeCredential } from '../src/Interface'

class BybitApi implements INodeCredential {
    label: string
    name: string
    version: number
    description: string
    inputs: INodeParams[]

    constructor() {
        this.label = 'Bybit API'
        this.name = 'bybitApi'
        this.version = 1.0
        this.description = 'Bybit cryptocurrency exchange API credentials'
        this.inputs = [
            {
                label: 'API Key',
                name: 'apiKey',
                type: 'password',
                placeholder: 'Enter your Bybit API Key'
            },
            {
                label: 'API Secret',
                name: 'apiSecret',
                type: 'password',
                placeholder: 'Enter your Bybit API Secret'
            },
            {
                label: 'Use Testnet',
                name: 'testnet',
                type: 'boolean',
                optional: true,
                default: false,
                description: 'Use Bybit Testnet for testing purposes'
            }
        ]
    }
}

module.exports = { credClass: BybitApi }
