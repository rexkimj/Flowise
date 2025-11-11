import { INodeParams, INodeCredential } from '../src/Interface'

class KoreaInvestmentApi implements INodeCredential {
    label: string
    name: string
    version: number
    description: string
    inputs: INodeParams[]

    constructor() {
        this.label = 'Korea Investment & Securities API'
        this.name = 'koreaInvestmentApi'
        this.version = 1.0
        this.description = 'Korea Investment & Securities (한국투자증권) API credentials for stock trading'
        this.inputs = [
            {
                label: 'App Key',
                name: 'appKey',
                type: 'password',
                placeholder: 'Enter your App Key (앱 키)'
            },
            {
                label: 'App Secret',
                name: 'appSecret',
                type: 'password',
                placeholder: 'Enter your App Secret (앱 시크릿)'
            },
            {
                label: 'Account Number',
                name: 'accountNumber',
                type: 'string',
                placeholder: 'Enter your account number (계좌번호)'
            },
            {
                label: 'Account Type',
                name: 'accountType',
                type: 'options',
                options: [
                    {
                        label: '실전투자',
                        name: 'real'
                    },
                    {
                        label: '모의투자',
                        name: 'virtual'
                    }
                ],
                default: 'virtual',
                description: 'Select account type (계좌 유형)'
            },
            {
                label: 'API Base URL',
                name: 'baseUrl',
                type: 'string',
                optional: true,
                default: 'https://openapi.koreainvestment.com:9443',
                description: 'API endpoint (leave default unless using virtual trading)'
            }
        ]
    }
}

module.exports = { credClass: KoreaInvestmentApi }
