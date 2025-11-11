# Flowise 트레이딩 시스템 사용 가이드

## 개요

Flowise에 통합된 노드 기반 자동 매매 시스템입니다. 다양한 거래소 API를 연결하고 AI를 활용하여 자동 매매를 실행할 수 있습니다.

## 주요 기능

### 1. 거래소 연동
- **암호화폐 거래소**: Binance, Bybit, Bitmex
- **한국 증권**: 한국투자증권
- CCXT 라이브러리 기반으로 100+ 거래소 확장 가능

### 2. 시장 데이터
- 실시간 가격 조회 (Market Price)
- OHLCV 캔들스틱 데이터
- 호가창 데이터

### 3. 주문 실행
- 시장가 주문 (Market Order)
- 지정가 주문 (Limit Order)
- 스탑로스 (Stop Loss)
- Dry-run 모드 (테스트 주문)

### 4. AI 트레이딩 에이전트
- LLM 기반 시장 분석
- 자동 매매 결정
- 리스크 평가
- 전략 커스터마이징

### 5. 포트폴리오 관리
- 멀티 거래소 통합 관리
- 실시간 포지션 추적
- 수익률 계산

### 6. 리포팅
- 성과 분석
- ROI 계산
- 거래 이력

---

## 빠른 시작

### 1단계: Credential 설정

먼저 거래소 API 키를 Flowise에 등록합니다.

**Binance 예제:**
1. Flowise UI에서 Settings → Credentials로 이동
2. "Add Credential" 클릭
3. "Binance API" 선택
4. API Key와 API Secret 입력
5. Testnet 옵션 선택 (테스트용)
6. 저장

**한국투자증권 예제:**
1. "Korea Investment & Securities API" 선택
2. App Key, App Secret 입력
3. 계좌번호 입력
4. 계좌 유형 선택 (실전투자/모의투자)
5. 저장

### 2단계: 기본 플로우 생성

**간단한 가격 모니터링 플로우:**

```
[Binance Exchange] → [Market Price] → [Chat Output]
```

1. **Binance Exchange 노드** 추가
   - Credential: 앞서 생성한 Binance API
   - Exchange Type: Spot

2. **Market Price 노드** 추가
   - Exchange: Binance Exchange 노드 연결
   - Symbol: BTC/USDT

3. **Chat Output** 또는 다른 출력 노드로 결과 확인

### 3단계: AI 트레이딩 봇 만들기

**AI 기반 자동 매매 플로우:**

```
[Binance Exchange] → [OHLCV] → [Trading Agent] → [Market Order]
                                      ↑
                                  [ChatOpenAI]
```

1. **Binance Exchange 노드**
   - Testnet 활성화 (안전한 테스트)

2. **OHLCV 노드**
   - Symbol: BTC/USDT
   - Timeframe: 1h
   - Limit: 100

3. **ChatOpenAI 노드** (또는 다른 LLM)
   - Model: gpt-4
   - Temperature: 0.7

4. **Trading Agent 노드**
   - Chat Model: ChatOpenAI 노드 연결
   - Market Data: OHLCV 노드 연결
   - Trading Strategy: (프롬프트 입력)

```
You are a professional cryptocurrency trader. Analyze the market data and decide:
- Action: BUY, SELL, or HOLD
- Reasoning: Explain your decision
- Confidence: 0-100%
- Risk Level: LOW, MEDIUM, HIGH

Consider:
- Price trends and momentum
- Support and resistance levels
- Volume patterns
- Risk management principles
```

5. **Market Order 노드**
   - Exchange: Binance Exchange 노드 연결
   - Symbol: BTC/USDT
   - Side: buy (또는 Trading Agent의 결정에 따라)
   - Amount: 0.001
   - **Dry Run: true** (실제 주문 전 테스트 필수!)

---

## 고급 플로우 예제

### 1. 멀티 익스체인지 포트폴리오 관리

```
[Binance Exchange] ─┐
[Bybit Exchange] ───┼→ [Portfolio Manager] → [Performance Report]
[Bitmex Exchange] ──┘
```

여러 거래소의 자산을 통합 관리하고 성과를 분석합니다.

### 2. 리스크 관리 포함 트레이딩

```
[Exchange] → [Market Price] → [Trading Agent] → [Condition] → [Market Order]
                                                      ↓
                                                 [Stop Loss]
```

AI 에이전트의 결정에 조건을 추가하고, 자동으로 스탑로스를 설정합니다.

### 3. 기술적 분석 기반 트레이딩

```
[Exchange] → [OHLCV] → [Custom Function] → [Trading Agent] → [Order]
                              ↓
                    (RSI, MACD 계산)
```

OHLCV 데이터로 기술적 지표를 계산하고 AI에 제공합니다.

---

## 노드 상세 설명

### 거래소 노드

#### Binance Exchange
- **입력**:
  - Exchange Type: spot, future, delivery, margin
  - Enable Rate Limit: API 요청 제한 자동 관리
  - Timeout: 요청 타임아웃 (ms)
- **출력**: Exchange 연결 객체

#### Bybit Exchange
- **입력**:
  - Exchange Type: spot, linear, inverse
- **출력**: Exchange 연결 객체

#### Bitmex Exchange
- **입력**: 기본 설정만 제공
- **출력**: Exchange 연결 객체

#### Korea Investment Exchange
- **입력**: Timeout
- **출력**:
  - Exchange 연결 객체
  - Helper methods: getCurrentPrice(), getBalance(), createOrder()

### 시장 데이터 노드

#### Market Price
- **입력**:
  - Exchange: 거래소 연결
  - Symbol: 거래쌍 (예: BTC/USDT, 005930)
- **출력**:
  - currentPrice: 현재가
  - change24h: 24시간 변동률
  - volume24h: 24시간 거래량
  - bid/ask: 매수/매도 호가
  - spread: 스프레드

#### OHLCV
- **입력**:
  - Exchange: 거래소 연결
  - Symbol: 거래쌍
  - Timeframe: 1m, 5m, 15m, 30m, 1h, 4h, 1d, 1w, 1M
  - Limit: 캔들 개수 (기본 100)
- **출력**:
  - candles: [{timestamp, open, high, low, close, volume}]
  - currentPrice: 현재가
  - priceChange: 가격 변동
  - averageVolume: 평균 거래량

### 주문 노드

#### Market Order
- **입력**:
  - Exchange: 거래소 연결
  - Symbol: 거래쌍
  - Side: buy | sell
  - Amount: 수량
  - Position Side: long | short (선물만)
  - **Dry Run**: true (기본) - 실제 주문 방지
- **출력**:
  - orderId: 주문 ID
  - status: filled | pending | canceled
  - price: 체결 가격
  - cost: 총 비용

⚠️ **중요**: Dry Run을 false로 설정하면 실제 주문이 실행됩니다!

### AI 노드

#### Trading Agent
- **입력**:
  - Chat Model: LLM 모델 (필수)
  - Market Data: 시장 데이터 (선택)
  - Trading Strategy: 트레이딩 전략 프롬프트
  - Risk Tolerance: conservative | moderate | aggressive
  - Max Position Size: 최대 포지션 크기 (%)
- **출력**:
  - decision: BUY | SELL | HOLD
  - reasoning: 결정 이유
  - confidence: 신뢰도 (0-100)
  - riskLevel: LOW | MEDIUM | HIGH
  - suggestedAmount: 제안 포지션 크기
  - stopLoss/takeProfit: 제안 손절/익절가

### 포트폴리오 노드

#### Portfolio Manager
- **입력**:
  - Exchanges: 거래소 목록 (여러 개 가능)
- **출력**:
  - totalValue: 총 자산 가치 (USD)
  - positions: 포지션 목록
  - exchangeCount: 거래소 개수
  - positionCount: 포지션 개수

#### Performance Report
- **입력**:
  - Portfolio: 포트폴리오 매니저 (선택)
  - Initial Capital: 초기 자본
- **출력**:
  - currentValue: 현재 가치
  - profitLoss: 손익
  - totalReturn: 총 수익률 (%)
  - roi: ROI (%)

---

## 안전 수칙

### ⚠️ 필수 안전 조치

1. **항상 테스트넷 먼저 사용**
   - Binance, Bybit, Bitmex 모두 테스트넷 제공
   - Credential 설정 시 "Use Testnet" 활성화

2. **Dry Run 모드 활성화**
   - Market Order 노드의 "Dry Run" 옵션을 true로 설정
   - 실제 주문 전 시뮬레이션 확인

3. **소액으로 시작**
   - 실전 거래 시 소액부터 시작
   - 전략 검증 후 점진적으로 증액

4. **스탑로스 필수**
   - 모든 주문에 스탑로스 설정
   - 최대 손실 제한

5. **API 키 권한 제한**
   - 거래소에서 API 키 생성 시 출금 권한 제거
   - 필요한 권한만 부여 (읽기, 거래)

6. **정기적인 모니터링**
   - 봇 실행 중 정기적으로 확인
   - 예상치 못한 동작 시 즉시 중단

### 권장 설정

```yaml
Risk Management:
  - Max Position Size: 10% of portfolio
  - Stop Loss: 2-3% below entry
  - Take Profit: 5-10% above entry
  - Max Daily Loss: 5% of portfolio

Trading Strategy:
  - Risk Tolerance: Conservative or Moderate
  - Timeframe: 1h or 4h (less noise)
  - Min Confidence: 70% before execution
```

---

## 문제 해결

### 일반적인 오류

#### "Exchange and Symbol are required"
- Exchange 노드가 제대로 연결되었는지 확인
- Symbol 형식 확인 (예: BTC/USDT, 005930)

#### "Failed to fetch price"
- API 키가 올바른지 확인
- 거래소 API 제한 확인 (Rate Limit)
- Symbol이 해당 거래소에 존재하는지 확인

#### "Insufficient balance"
- 계좌 잔고 확인
- Testnet인 경우 테스트 자금 수령 필요

#### "Invalid API credentials"
- Credential 재확인
- API 키 권한 확인 (읽기, 거래 권한 필요)

### 디버깅 팁

1. **Chat Output 노드 추가**
   - 중간 결과를 확인하기 위해 Chat Output 추가

2. **Dry Run 활성화**
   - 실제 주문 없이 로직 테스트

3. **로그 확인**
   - Flowise 서버 로그에서 에러 메시지 확인

---

## FAQ

### Q: 실제 거래를 시작하려면?
A:
1. 테스트넷에서 충분히 테스트
2. Dry Run으로 전략 검증
3. Credential에서 Testnet 비활성화
4. Market Order의 Dry Run을 false로 설정
5. 소액으로 시작

### Q: 여러 거래쌍을 동시에 거래하려면?
A: 각 거래쌍마다 별도의 플로우를 생성하거나, Custom Function 노드로 반복 처리

### Q: 레버리지 설정은?
A: Binance/Bybit Exchange 노드에서 Futures 타입 선택 후, 거래소 웹에서 레버리지 설정

### Q: 스케줄링은?
A: Flowise의 Scheduler 기능 또는 외부 크론잡 사용

### Q: 백테스팅은?
A: 현재 버전에서는 지원하지 않음. OHLCV 데이터를 가져와 별도 분석 필요

---

## 다음 단계

1. **전략 개선**
   - 더 정교한 프롬프트 작성
   - 기술적 지표 추가 (RSI, MACD 등)
   - 멀티 타임프레임 분석

2. **리스크 관리 강화**
   - Position Sizing 알고리즘
   - 동적 스탑로스
   - 포트폴리오 리밸런싱

3. **성과 분석**
   - 거래 이력 데이터베이스 저장
   - 백테스팅 시스템 구축
   - 알파/베타 계산

4. **확장**
   - 더 많은 거래소 추가
   - WebSocket 실시간 데이터
   - 소셜 트레이딩 (신호 공유)

---

## 참고 자료

- [Flowise 공식 문서](https://docs.flowiseai.com)
- [CCXT 문서](https://docs.ccxt.com)
- [Binance API 문서](https://binance-docs.github.io/apidocs/)
- [Bybit API 문서](https://bybit-exchange.github.io/docs/)
- [한국투자증권 API 문서](https://apiportal.koreainvestment.com/)

---

## 라이선스 및 면책

이 시스템은 교육 및 연구 목적으로 제공됩니다. 실제 자금을 사용한 거래의 모든 손실에 대한 책임은 사용자에게 있습니다. 투자 전 충분한 테스트와 리스크 관리를 권장합니다.

**면책 조항**: 이 소프트웨어는 "있는 그대로" 제공되며, 어떠한 보증도 하지 않습니다. 자동 매매는 높은 리스크를 수반하므로 신중하게 사용하시기 바랍니다.
