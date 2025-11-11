# 노드 기반 자동 매매 시스템 아키텍처

## 시스템 개요

Flowise 플랫폼에 통합되는 노드 기반 자동 매매 시스템입니다. 다양한 거래소와 연동하여 AI 기반 트레이딩 전략을 실행할 수 있습니다.

## 주요 기능

### 1. 거래소 연동
- **암호화폐 거래소**: Binance, Bybit, Bitmex
- **한국 증권**: 한국투자증권 API
- 실시간 시세 데이터 수집
- 주문 실행 (매수/매도)

### 2. 트레이딩 기능
- 포트폴리오 관리
- 롱/숏 포지션 관리
- 레버리지 설정
- 스탑로스 자동 실행
- 리스크 경고 시스템

### 3. AI 통합
- LLM 기반 트레이딩 판단
- 시장 데이터 분석
- 자동 매매 전략 실행

### 4. 리포팅
- 실시간 수익률 계산
- 거래 이력 추적
- 성과 분석 리포트

---

## 노드 카테고리: "Trading"

새로운 노드 카테고리 `Trading`을 추가하여 다음 노드들을 구현합니다:

### 노드 구조

```
packages/components/
├── nodes/
│   └── trading/                        # 새로운 카테고리
│       ├── exchanges/                  # 거래소 연결 노드
│       │   ├── BinanceExchange/
│       │   ├── BybitExchange/
│       │   ├── BitmexExchange/
│       │   └── KoreaInvestment/
│       ├── marketdata/                 # 시세 데이터 노드
│       │   ├── MarketPrice/
│       │   ├── OHLCV/
│       │   └── OrderBook/
│       ├── orders/                     # 주문 노드
│       │   ├── MarketOrder/
│       │   ├── LimitOrder/
│       │   ├── StopLoss/
│       │   └── TakeProfit/
│       ├── portfolio/                  # 포트폴리오 노드
│       │   ├── PortfolioManager/
│       │   ├── PositionTracker/
│       │   └── BalanceChecker/
│       ├── risk/                       # 리스크 관리 노드
│       │   ├── RiskAnalyzer/
│       │   ├── LeverageManager/
│       │   └── RiskAlert/
│       ├── agents/                     # AI 트레이딩 에이전트
│       │   ├── TradingAgent/
│       │   ├── MarketAnalyzer/
│       │   └── StrategyExecutor/
│       └── reporting/                  # 리포팅 노드
│           ├── PerformanceReport/
│           ├── TradeHistory/
│           └── ProfitCalculator/
└── credentials/
    ├── BinanceApi.credential.ts
    ├── BybitApi.credential.ts
    ├── BitmexApi.credential.ts
    └── KoreaInvestmentApi.credential.ts
```

---

## 노드 설계

### 1. 거래소 연결 노드

#### BinanceExchange
```typescript
category: "Trading"
baseClasses: ["BinanceExchange", "CryptoExchange"]
credential: "binanceApi"
inputs:
  - testnet: boolean
  - exchangeType: "spot" | "futures" | "margin"
output:
  - exchangeConnection: BinanceExchange
```

#### BybitExchange
```typescript
category: "Trading"
baseClasses: ["BybitExchange", "CryptoExchange"]
credential: "bybitApi"
inputs:
  - testnet: boolean
  - exchangeType: "spot" | "linear" | "inverse"
output:
  - exchangeConnection: BybitExchange
```

#### BitmexExchange
```typescript
category: "Trading"
baseClasses: ["BitmexExchange", "CryptoExchange"]
credential: "bitmexApi"
inputs:
  - testnet: boolean
output:
  - exchangeConnection: BitmexExchange
```

#### KoreaInvestment
```typescript
category: "Trading"
baseClasses: ["KoreaInvestment", "StockExchange"]
credential: "koreaInvestmentApi"
inputs:
  - accountType: "실전투자" | "모의투자"
  - accountNumber: string
output:
  - exchangeConnection: KoreaInvestment
```

---

### 2. 시세 데이터 노드

#### MarketPrice
```typescript
category: "Trading"
baseClasses: ["MarketPrice", "MarketData"]
inputs:
  - exchange: CryptoExchange | StockExchange
  - symbol: string (예: "BTC/USDT")
  - interval: number (ms, 기본값 1000)
output:
  - currentPrice: number
  - timestamp: number
  - change24h: number
```

#### OHLCV (Open, High, Low, Close, Volume)
```typescript
category: "Trading"
baseClasses: ["OHLCV", "MarketData"]
inputs:
  - exchange: CryptoExchange | StockExchange
  - symbol: string
  - timeframe: "1m" | "5m" | "15m" | "1h" | "4h" | "1d"
  - limit: number (기본값 100)
output:
  - candles: Array<{timestamp, open, high, low, close, volume}>
```

#### OrderBook
```typescript
category: "Trading"
baseClasses: ["OrderBook", "MarketData"]
inputs:
  - exchange: CryptoExchange | StockExchange
  - symbol: string
  - depth: number (기본값 20)
output:
  - bids: Array<[price, amount]>
  - asks: Array<[price, amount]>
```

---

### 3. 주문 노드

#### MarketOrder
```typescript
category: "Trading"
baseClasses: ["MarketOrder", "Order"]
inputs:
  - exchange: CryptoExchange | StockExchange
  - symbol: string
  - side: "buy" | "sell"
  - amount: number
  - positionSide: "long" | "short" (futures만)
output:
  - orderId: string
  - status: "filled" | "pending" | "canceled"
  - executedPrice: number
  - executedAmount: number
```

#### LimitOrder
```typescript
category: "Trading"
baseClasses: ["LimitOrder", "Order"]
inputs:
  - exchange: CryptoExchange | StockExchange
  - symbol: string
  - side: "buy" | "sell"
  - amount: number
  - price: number
  - timeInForce: "GTC" | "IOC" | "FOK"
output:
  - orderId: string
  - status: "filled" | "pending" | "canceled"
```

#### StopLoss
```typescript
category: "Trading"
baseClasses: ["StopLoss", "Order"]
inputs:
  - exchange: CryptoExchange | StockExchange
  - symbol: string
  - side: "buy" | "sell"
  - amount: number
  - stopPrice: number
  - triggerPrice: number (optional)
output:
  - orderId: string
  - isActive: boolean
```

---

### 4. 포트폴리오 노드

#### PortfolioManager
```typescript
category: "Trading"
baseClasses: ["PortfolioManager"]
inputs:
  - exchanges: Array<CryptoExchange | StockExchange>
  - autoRebalance: boolean
  - targetAllocation: Object<symbol, percentage>
output:
  - totalValue: number (USD)
  - positions: Array<{symbol, amount, value, pnl}>
  - cash: number
```

#### PositionTracker
```typescript
category: "Trading"
baseClasses: ["PositionTracker"]
inputs:
  - exchange: CryptoExchange | StockExchange
  - symbol: string (optional, 전체 포지션이면 생략)
output:
  - positions: Array<{
      symbol: string,
      side: "long" | "short",
      amount: number,
      entryPrice: number,
      currentPrice: number,
      leverage: number,
      unrealizedPnL: number,
      margin: number
    }>
```

#### BalanceChecker
```typescript
category: "Trading"
baseClasses: ["BalanceChecker"]
inputs:
  - exchange: CryptoExchange | StockExchange
  - currency: string (기본값 "USDT")
output:
  - free: number
  - used: number
  - total: number
```

---

### 5. 리스크 관리 노드

#### RiskAnalyzer
```typescript
category: "Trading"
baseClasses: ["RiskAnalyzer"]
inputs:
  - portfolio: PortfolioManager
  - maxDrawdown: number (%)
  - maxPositionSize: number (%)
  - maxLeverage: number
output:
  - riskScore: number (0-100)
  - warnings: Array<string>
  - recommendations: Array<string>
  - isRiskAcceptable: boolean
```

#### LeverageManager
```typescript
category: "Trading"
baseClasses: ["LeverageManager"]
inputs:
  - exchange: CryptoExchange
  - symbol: string
  - targetLeverage: number (1-125)
output:
  - currentLeverage: number
  - maxLeverage: number
  - marginRatio: number
  - liquidationPrice: number
```

#### RiskAlert
```typescript
category: "Trading"
baseClasses: ["RiskAlert"]
inputs:
  - position: PositionTracker
  - priceThreshold: number (% 변동)
  - pnlThreshold: number (% 손익)
  - marginRatioThreshold: number (%)
output:
  - alerts: Array<{
      type: "price_move" | "pnl_limit" | "margin_warning",
      severity: "low" | "medium" | "high",
      message: string
    }>
```

---

### 6. AI 트레이딩 에이전트

#### TradingAgent
```typescript
category: "Trading"
baseClasses: ["TradingAgent", "Agent"]
inputs:
  - chatModel: BaseChatModel
  - marketData: MarketData
  - portfolio: PortfolioManager
  - riskAnalyzer: RiskAnalyzer
  - tools: Array<Tool> (주문 도구들)
  - strategy: string (프롬프트)
output:
  - decision: {
      action: "buy" | "sell" | "hold",
      symbol: string,
      amount: number,
      reasoning: string
    }
```

#### MarketAnalyzer
```typescript
category: "Trading"
baseClasses: ["MarketAnalyzer"]
inputs:
  - chatModel: BaseChatModel
  - ohlcv: OHLCV
  - orderBook: OrderBook
  - news: Array<string> (optional)
  - indicators: Array<string> (RSI, MACD, 볼린저밴드 등)
output:
  - analysis: {
      trend: "bullish" | "bearish" | "neutral",
      strength: number (0-100),
      signals: Array<string>,
      summary: string
    }
```

#### StrategyExecutor
```typescript
category: "Trading"
baseClasses: ["StrategyExecutor"]
inputs:
  - agent: TradingAgent
  - interval: number (ms, 실행 주기)
  - dryRun: boolean (실제 주문 없이 시뮬레이션)
output:
  - executedTrades: Array<Trade>
  - performance: {
      totalTrades: number,
      winRate: number,
      totalPnL: number
    }
```

---

### 7. 리포팅 노드

#### PerformanceReport
```typescript
category: "Trading"
baseClasses: ["PerformanceReport"]
inputs:
  - portfolio: PortfolioManager
  - startDate: Date
  - endDate: Date
output:
  - report: {
      totalReturn: number (%),
      sharpeRatio: number,
      maxDrawdown: number (%),
      winRate: number (%),
      profitFactor: number,
      totalTrades: number
    }
```

#### TradeHistory
```typescript
category: "Trading"
baseClasses: ["TradeHistory"]
inputs:
  - exchange: CryptoExchange | StockExchange
  - symbol: string (optional)
  - startDate: Date
  - endDate: Date
output:
  - trades: Array<{
      id: string,
      timestamp: Date,
      symbol: string,
      side: "buy" | "sell",
      price: number,
      amount: number,
      fee: number,
      pnl: number
    }>
```

#### ProfitCalculator
```typescript
category: "Trading"
baseClasses: ["ProfitCalculator"]
inputs:
  - trades: TradeHistory
  - initialCapital: number
output:
  - totalProfit: number
  - totalLoss: number
  - netProfit: number
  - roi: number (%)
  - dailyReturns: Array<{date, return}>
```

---

## Credential 설계

### BinanceApi
```typescript
name: "binanceApi"
inputs:
  - apiKey: password
  - secretKey: password
  - testnet: boolean (optional)
```

### BybitApi
```typescript
name: "bybitApi"
inputs:
  - apiKey: password
  - secretKey: password
  - testnet: boolean (optional)
```

### BitmexApi
```typescript
name: "bitmexApi"
inputs:
  - apiKey: password
  - secretKey: password
  - testnet: boolean (optional)
```

### KoreaInvestmentApi
```typescript
name: "koreaInvestmentApi"
inputs:
  - appKey: password
  - appSecret: password
  - accountNumber: string
  - accountType: "실전투자" | "모의투자"
```

---

## 플로우 예제

### 예제 1: 간단한 자동 매매 봇

```
[BinanceExchange] → [MarketPrice] → [TradingAgent] → [MarketOrder]
                                          ↑
                                    [ChatOpenAI]
```

1. Binance 거래소 연결
2. BTC/USDT 실시간 가격 모니터링
3. AI 에이전트가 가격 데이터 분석
4. 매수/매도 결정 시 시장가 주문 실행

### 예제 2: 리스크 관리가 포함된 트레이딩

```
[BinanceExchange] → [PositionTracker] ──┐
                                        │
[MarketPrice] → [MarketAnalyzer] ──────┼→ [RiskAnalyzer] → [TradingAgent] → [LimitOrder]
                     ↑                  │                         ↑
                [ChatOpenAI]            │                    [ChatOpenAI]
                                        │
[OHLCV] ────────────────────────────────┘
                                        │
                                   [StopLoss]
```

1. 거래소 연결 및 포지션 추적
2. 시장 데이터 수집 (가격, OHLCV)
3. AI가 시장 분석
4. 리스크 분석기가 안전성 확인
5. 에이전트가 매매 결정
6. 지정가 주문 + 스탑로스 자동 설정

### 예제 3: 포트폴리오 관리 및 리포팅

```
[BinanceExchange] ─┐
[BybitExchange] ───┼→ [PortfolioManager] → [PerformanceReport]
[BitmexExchange] ──┘         │
                             ↓
                      [TradeHistory] → [ProfitCalculator]
```

1. 여러 거래소 동시 연결
2. 통합 포트폴리오 관리
3. 거래 이력 추적
4. 수익률 계산 및 리포트 생성

---

## 기술 스택

### 거래소 연동 라이브러리
- **CCXT**: 암호화폐 거래소 통합 라이브러리
  - Binance, Bybit, Bitmex 등 100+ 거래소 지원
  - npm: `ccxt`

### 한국투자증권 API
- **KIS (Korea Investment & Securities) API**
  - REST API
  - WebSocket 실시간 시세
  - npm: 직접 구현 또는 `node-fetch` 사용

### 기술 분석 라이브러리
- **Technicalindicators**: RSI, MACD, 볼린저밴드 등
  - npm: `technicalindicators`

### 데이터베이스
- Flowise 기존 데이터베이스 활용
  - 거래 이력 저장
  - 포트폴리오 상태 저장

---

## 보안 고려사항

1. **API 키 관리**
   - Flowise Credential 시스템 활용 (AES-256 암호화)
   - 환경 변수 지원

2. **주문 실행 안전장치**
   - Dry-run 모드 (테스트 주문)
   - 최대 주문 크기 제한
   - Rate limiting

3. **리스크 관리**
   - 스탑로스 필수
   - 최대 레버리지 제한
   - 포지션 크기 제한

4. **감사 로그**
   - 모든 주문 기록
   - 에이전트 결정 이유 저장

---

## 개발 순서

1. ✅ **Phase 1**: Credential 생성
2. **Phase 2**: 거래소 연결 노드 (Binance 우선)
3. **Phase 3**: 시세 데이터 노드
4. **Phase 4**: 주문 노드 (Market, Limit, StopLoss)
5. **Phase 5**: 포트폴리오 관리 노드
6. **Phase 6**: 리스크 관리 노드
7. **Phase 7**: AI 트레이딩 에이전트
8. **Phase 8**: 리포팅 노드
9. **Phase 9**: 테스트 및 문서화

---

## 다음 단계

1. CCXT 라이브러리 설치
2. Credential 파일 생성 (BinanceApi, BybitApi 등)
3. 첫 번째 노드 구현: BinanceExchange
4. 시세 데이터 노드 구현
5. 간단한 플로우 테스트
