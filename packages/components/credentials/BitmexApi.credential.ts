import { INodeParams, INodeCredential } from '../src/Interface'

class BitmexApi implements INodeCredential {
    label: string
    name: string
    version: number
    description: string
    inputs: INodeParams[]

    constructor() {
        this.label = 'Bitmex API'
        this.name = 'bitmexApi'
        this.version = 1.0
        this.description = 'Bitmex cryptocurrency exchange API credentials'
        this.inputs = [
            {
                label: 'API Key',
                name: 'apiKey',
                type: 'password',
                placeholder: 'Enter your Bitmex API Key'
            },
            {
                label: 'API Secret',
                name: 'apiSecret',
                type: 'password',
                placeholder: 'Enter your Bitmex API Secret'
            },
            {
                label: 'Use Testnet',
                name: 'testnet',
                type: 'boolean',
                optional: true,
                default: false,
                description: 'Use Bitmex Testnet for testing purposes'
            }
        ]
    }
}

module.exports = { credClass: BitmexApi }
