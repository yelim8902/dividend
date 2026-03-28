from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import functools
import time

from data.fetch_data import fetch_all_stocks, fetch_price_history, DIVIDEND_STOCKS
from portfolio.optimize import (
    optimize_portfolio,
    simulate_portfolio_growth,
    calc_freedom_date,
    calc_required_capital,
)

app = FastAPI(title="Dividend Portfolio API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# 간단한 메모리 캐시
_cache = {}
CACHE_TTL = 3600  # 1시간

def get_cache(key):
    if key in _cache:
        data, ts = _cache[key]
        if time.time() - ts < CACHE_TTL:
            return data
    return None

def set_cache(key, data):
    _cache[key] = (data, time.time())


# ── 요청 모델 ──────────────────────────────────────
class OptimizeRequest(BaseModel):
    tickers: list[str]
    risk_profile: str = "moderate"  # conservative | moderate | aggressive

class SimulationRequest(BaseModel):
    tickers: list[str]
    weights: dict[str, float]
    initial_capital: float      # 원
    monthly_contribution: float # 원
    years: int = 20
    tax_rate: float = 0.154
    reinvest_dividends: bool = True
    dividend_growth_rate: Optional[float] = None  # None이면 종목 평균 사용

class FreedomRequest(BaseModel):
    target_monthly_income: float  # 원
    initial_capital: float
    monthly_contribution: float
    dividend_yield: float         # 소수 (예: 0.04)
    dividend_growth_rate: float = 5.0
    annual_return: float = 0.08
    tax_rate: float = 0.154


# ── 엔드포인트 ─────────────────────────────────────
@app.get("/api/stocks")
def get_stocks():
    """모든 배당주 기본 정보 (캐시)"""
    cached = get_cache("all_stocks")
    if cached:
        return cached

    tickers = list(DIVIDEND_STOCKS.keys())
    data = fetch_all_stocks(tickers)
    result = {"stocks": data}
    set_cache("all_stocks", result)
    return result


@app.get("/api/stock/{ticker}")
def get_stock(ticker: str):
    cached = get_cache(f"stock_{ticker}")
    if cached:
        return cached
    data = fetch_all_stocks([ticker.upper()])
    if not data:
        raise HTTPException(status_code=404, detail="종목을 찾을 수 없습니다")
    set_cache(f"stock_{ticker}", data[0])
    return data[0]


@app.post("/api/optimize")
def optimize(req: OptimizeRequest):
    """포트폴리오 최적화"""
    if len(req.tickers) < 2:
        raise HTTPException(status_code=400, detail="최소 2개 종목이 필요합니다")

    cache_key = f"opt_{'_'.join(sorted(req.tickers))}_{req.risk_profile}"
    cached = get_cache(cache_key)
    if cached:
        return cached

    prices = fetch_price_history(req.tickers, period="3y")
    if prices.empty or len(prices.columns) < 2:
        raise HTTPException(status_code=500, detail="주가 데이터를 가져올 수 없습니다")

    prices = prices.dropna()
    returns = prices.pct_change().dropna()

    result = optimize_portfolio(returns, risk_profile=req.risk_profile)
    set_cache(cache_key, result)
    return result


@app.post("/api/simulate")
def simulate(req: SimulationRequest):
    """배당 성장 시뮬레이션"""
    # 종목별 가중평균 배당수익률 + 성장률 계산
    stocks_data = fetch_all_stocks(req.tickers)
    stock_map = {s["ticker"]: s for s in stocks_data}

    weighted_yield = 0.0
    weighted_dgr = 0.0
    total_weight = 0.0

    for ticker, weight in req.weights.items():
        if ticker in stock_map:
            s = stock_map[ticker]
            weighted_yield += (s["dividend_yield"] / 100) * weight
            weighted_dgr += s["dividend_growth_rate"] * weight
            total_weight += weight

    if total_weight == 0:
        raise HTTPException(status_code=400, detail="유효한 종목이 없습니다")

    weighted_yield /= total_weight
    weighted_dgr /= total_weight

    dgr = req.dividend_growth_rate if req.dividend_growth_rate is not None else weighted_dgr

    # 자본 수익률 추정 (배당 포함 총수익 - 배당수익률)
    annual_return = weighted_yield + 0.04  # 보수적 추정

    simulation = simulate_portfolio_growth(
        initial_capital=req.initial_capital,
        monthly_contribution=req.monthly_contribution,
        annual_return=annual_return,
        dividend_yield=weighted_yield,
        dividend_growth_rate=dgr,
        years=req.years,
        tax_rate=req.tax_rate,
        reinvest_dividends=req.reinvest_dividends,
    )

    return {
        "simulation": simulation,
        "portfolio_stats": {
            "weighted_yield": round(weighted_yield * 100, 2),
            "weighted_dgr": round(weighted_dgr, 2),
            "annual_return": round(annual_return * 100, 2),
        },
        "stocks": stocks_data,
    }


@app.post("/api/freedom")
def freedom_calc(req: FreedomRequest):
    """경제적 자유 달성 시점 계산"""
    result = calc_freedom_date(
        target_monthly_income=req.target_monthly_income,
        initial_capital=req.initial_capital,
        monthly_contribution=req.monthly_contribution,
        dividend_yield=req.dividend_yield,
        dividend_growth_rate=req.dividend_growth_rate,
        annual_return=req.annual_return,
        tax_rate=req.tax_rate,
    )

    required = calc_required_capital(
        target_monthly_income=req.target_monthly_income,
        dividend_yield=req.dividend_yield,
        tax_rate=req.tax_rate,
    )

    return {**result, "required_capital": required}


@app.get("/api/health")
def health():
    return {"status": "ok"}
