import { ICommonObject, INode, INodeData, INodeParams } from '../../../../src/Interface'
import { getCredentialData, getCredentialParam } from '../../../../src/utils'
import axios, { AxiosInstance } from 'axios'

interface KISTokenResponse {
    access_token: string
    token_type: string
    expires_in: number
}

class KoreaInvestmentExchange implements INode {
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
        this.label = 'Korea Investment Exchange'
        this.name = 'koreaInvestmentExchange'
        this.version = 1.0
        this.type = 'KoreaInvestment'
        this.icon = 'korea-investment.svg'
        this.category = 'Trading'
        this.description = 'Connect to Korea Investment & Securities (한국투자증권) for stock trading'
        this.baseClasses = [this.type, 'StockExchange', 'Exchange']
        this.credential = {
            label: 'Connect Credential',
            name: 'credential',
            type: 'credential',
            credentialNames: ['koreaInvestmentApi']
        }
        this.inputs = [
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
        const timeout = nodeData.inputs?.timeout as number

        // Get credential data
        const credentialData = await getCredentialData(nodeData.credential ?? '', options)
        const appKey = getCredentialParam('appKey', credentialData, nodeData)
        const appSecret = getCredentialParam('appSecret', credentialData, nodeData)
        const accountNumber = getCredentialParam('accountNumber', credentialData, nodeData)
        const accountType = getCredentialParam('accountType', credentialData, nodeData, 'virtual')
        let baseUrl = getCredentialParam('baseUrl', credentialData, nodeData, 'https://openapi.koreainvestment.com:9443')

        // Virtual trading uses different URL
        if (accountType === 'virtual') {
            baseUrl = 'https://openapivts.koreainvestment.com:29443'
        }

        // Create axios instance
        const axiosInstance: AxiosInstance = axios.create({
            baseURL: baseUrl,
            timeout: timeout ?? 30000,
            headers: {
                'Content-Type': 'application/json; charset=utf-8'
            }
        })

        // Get access token
        const tokenResponse = await this.getAccessToken(axiosInstance, appKey, appSecret)
        const accessToken = tokenResponse.access_token

        // Add authorization header to all requests
        axiosInstance.defaults.headers.common['authorization'] = `Bearer ${accessToken}`
        axiosInstance.defaults.headers.common['appkey'] = appKey
        axiosInstance.defaults.headers.common['appsecret'] = appSecret

        // Return exchange instance
        return {
            client: axiosInstance,
            exchangeName: 'Korea Investment & Securities',
            exchangeType: 'stock',
            accountNumber,
            accountType,
            baseUrl,
            accessToken,
            appKey,
            appSecret,
            // Helper methods
            getCurrentPrice: async (symbol: string) => {
                return this.getCurrentPrice(axiosInstance, appKey, appSecret, symbol)
            },
            getBalance: async () => {
                return this.getBalance(axiosInstance, appKey, appSecret, accountNumber)
            },
            createOrder: async (symbol: string, side: 'buy' | 'sell', quantity: number, price?: number) => {
                return this.createOrder(axiosInstance, appKey, appSecret, accountNumber, accountType, symbol, side, quantity, price)
            }
        }
    }

    private async getAccessToken(client: AxiosInstance, appKey: string, appSecret: string): Promise<KISTokenResponse> {
        const response = await client.post<KISTokenResponse>('/oauth2/tokenP', {
            grant_type: 'client_credentials',
            appkey: appKey,
            appsecret: appSecret
        })
        return response.data
    }

    private async getCurrentPrice(client: AxiosInstance, appKey: string, appSecret: string, symbol: string): Promise<any> {
        // symbol format: "005930" (Samsung Electronics)
        const response = await client.get('/uapi/domestic-stock/v1/quotations/inquire-price', {
            params: {
                fid_cond_mrkt_div_code: 'J',
                fid_input_iscd: symbol
            },
            headers: {
                'tr_id': 'FHKST01010100',
                'custtype': 'P'
            }
        })
        return response.data
    }

    private async getBalance(client: AxiosInstance, appKey: string, appSecret: string, accountNumber: string): Promise<any> {
        const [accountPrefix, accountSuffix] = accountNumber.split('-')
        const response = await client.get('/uapi/domestic-stock/v1/trading/inquire-balance', {
            params: {
                CANO: accountPrefix,
                ACNT_PRDT_CD: accountSuffix,
                AFHR_FLPR_YN: 'N',
                OFL_YN: '',
                INQR_DVSN: '02',
                UNPR_DVSN: '01',
                FUND_STTL_ICLD_YN: 'N',
                FNCG_AMT_AUTO_RDPT_YN: 'N',
                PRCS_DVSN: '01',
                CTX_AREA_FK100: '',
                CTX_AREA_NK100: ''
            },
            headers: {
                'tr_id': 'TTTC8434R'
            }
        })
        return response.data
    }

    private async createOrder(
        client: AxiosInstance,
        appKey: string,
        appSecret: string,
        accountNumber: string,
        accountType: string,
        symbol: string,
        side: 'buy' | 'sell',
        quantity: number,
        price?: number
    ): Promise<any> {
        const [accountPrefix, accountSuffix] = accountNumber.split('-')
        const orderType = price ? '00' : '01' // 00: limit, 01: market

        const trId = accountType === 'virtual'
            ? (side === 'buy' ? 'VTTC0802U' : 'VTTC0801U')
            : (side === 'buy' ? 'TTTC0802U' : 'TTTC0801U')

        const response = await client.post('/uapi/domestic-stock/v1/trading/order-cash', {
            CANO: accountPrefix,
            ACNT_PRDT_CD: accountSuffix,
            PDNO: symbol,
            ORD_DVSN: orderType,
            ORD_QTY: quantity.toString(),
            ORD_UNPR: price ? price.toString() : '0'
        }, {
            headers: {
                'tr_id': trId
            }
        })
        return response.data
    }
}

module.exports = { nodeClass: KoreaInvestmentExchange }
