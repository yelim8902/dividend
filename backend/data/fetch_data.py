import yfinance as yf
from concurrent.futures import ThreadPoolExecutor
import pandas as pd
import numpy as np

# 배당주 유니버스 (기존 7개 → 30개로 확장)
DIVIDEND_STOCKS = {
    # 배당 귀족 / 왕
    "KO":   {"name": "코카콜라", "sector": "필수소비재", "category": "배당왕"},
    "PG":   {"name": "P&G", "sector": "필수소비재", "category": "배당왕"},
    "JNJ":  {"name": "존슨앤존슨", "sector": "헬스케어", "category": "배당왕"},
    "MMM":  {"name": "3M", "sector": "산업재", "category": "배당귀족"},
    "CL":   {"name": "콜게이트", "sector": "필수소비재", "category": "배당귀족"},
    "PEP":  {"name": "펩시코", "sector": "필수소비재", "category": "배당귀족"},
    "ABT":  {"name": "애벗", "sector": "헬스케어", "category": "배당귀족"},

    # 리츠 (월배당)
    "O":    {"name": "리얼티인컴", "sector": "리츠", "category": "월배당"},
    "MAIN": {"name": "메인스트리트", "sector": "BDC", "category": "월배당"},
    "STAG": {"name": "스태그인더스트리얼", "sector": "리츠", "category": "월배당"},

    # 통신/유틸리티
    "T":    {"name": "AT&T", "sector": "통신", "category": "고배당"},
    "VZ":   {"name": "버라이즌", "sector": "통신", "category": "고배당"},
    "D":    {"name": "도미니언에너지", "sector": "유틸리티", "category": "고배당"},
    "SO":   {"name": "서던컴퍼니", "sector": "유틸리티", "category": "배당귀족"},

    # 금융
    "JPM":  {"name": "JP모건", "sector": "금융", "category": "배당성장"},
    "BLK":  {"name": "블랙록", "sector": "금융", "category": "배당성장"},

    # 에너지
    "XOM":  {"name": "엑슨모빌", "sector": "에너지", "category": "배당귀족"},
    "CVX":  {"name": "쉐브론", "sector": "에너지", "category": "배당귀족"},

    # ETF
    "SCHD": {"name": "SCHD", "sector": "ETF", "category": "배당ETF"},
    "VYM":  {"name": "VYM", "sector": "ETF", "category": "배당ETF"},
    "HDV":  {"name": "HDV", "sector": "ETF", "category": "배당ETF"},
    "DGRO": {"name": "DGRO", "sector": "ETF", "category": "배당성장ETF"},
    "DVY":  {"name": "DVY", "sector": "ETF", "category": "배당ETF"},

    # 배당 성장주
    "MSFT": {"name": "마이크로소프트", "sector": "기술", "category": "배당성장"},
    "AAPL": {"name": "애플", "sector": "기술", "category": "배당성장"},
    "V":    {"name": "비자", "sector": "금융", "category": "배당성장"},
    "MA":   {"name": "마스터카드", "sector": "금융", "category": "배당성장"},
}

# 배당 지급 월 (실제 데이터 기반)
DIVIDEND_MONTHS = {
    "KO":   [3, 6, 9, 12], "PG": [2, 5, 8, 11], "JNJ": [3, 6, 9, 12],
    "MMM":  [3, 6, 9, 12], "CL": [3, 6, 9, 12], "PEP": [1, 3, 6, 9],
    "ABT":  [2, 5, 8, 11], "T":  [2, 5, 8, 11], "VZ":  [2, 5, 8, 11],
    "D":    [3, 6, 9, 12], "SO": [3, 6, 9, 12], "JPM": [1, 4, 7, 10],
    "BLK":  [3, 6, 9, 12], "XOM": [3, 6, 9, 12], "CVX": [3, 6, 9, 12],
    "MSFT": [3, 6, 9, 12], "AAPL": [2, 5, 8, 11], "V": [3, 6, 9, 12],
    "MA":   [2, 5, 8, 11],
    # 월배당
    "O":    list(range(1, 13)), "MAIN": list(range(1, 13)), "STAG": list(range(1, 13)),
    # ETF (분기)
    "SCHD": [3, 6, 9, 12], "VYM": [3, 6, 9, 12], "HDV": [3, 6, 9, 12],
    "DGRO": [3, 6, 9, 12], "DVY": [3, 6, 9, 12],
}


def fetch_stock_info(ticker: str) -> dict:
    try:
        stock = yf.Ticker(ticker)
        info = stock.info

        # 배당수익률
        div_yield = info.get("dividendYield") or 0

        # 실제 최근 1년 배당금 합산
        hist = stock.dividends
        if not hist.empty:
            one_year_ago = pd.Timestamp.now() - pd.DateOffset(years=1)
            recent_divs = hist[hist.index >= one_year_ago]
            annual_div = float(recent_divs.sum()) if not recent_divs.empty else 0
        else:
            annual_div = 0

        current_price = info.get("currentPrice") or info.get("regularMarketPrice") or 0
        if current_price and annual_div:
            div_yield = annual_div / current_price

        # 배당 성장률 (5년)
        dgr = _calc_dividend_growth_rate(stock)

        meta = DIVIDEND_STOCKS.get(ticker, {})
        return {
            "ticker": ticker,
            "name": meta.get("name", ticker),
            "sector": meta.get("sector", "기타"),
            "category": meta.get("category", ""),
            "price": round(current_price, 2),
            "dividend_yield": round(div_yield * 100, 2),
            "annual_dividend": round(annual_div, 4),
            "dividend_growth_rate": dgr,
            "pe_ratio": info.get("trailingPE"),
            "market_cap": info.get("marketCap"),
            "dividend_months": DIVIDEND_MONTHS.get(ticker, [3, 6, 9, 12]),
            "payout_ratio": round((info.get("payoutRatio") or 0) * 100, 1),
        }
    except Exception as e:
        meta = DIVIDEND_STOCKS.get(ticker, {})
        return {
            "ticker": ticker,
            "name": meta.get("name", ticker),
            "sector": meta.get("sector", "기타"),
            "category": meta.get("category", ""),
            "price": 0,
            "dividend_yield": 0,
            "annual_dividend": 0,
            "dividend_growth_rate": 0,
            "pe_ratio": None,
            "market_cap": None,
            "dividend_months": DIVIDEND_MONTHS.get(ticker, [3, 6, 9, 12]),
            "payout_ratio": 0,
            "error": str(e),
        }


def _calc_dividend_growth_rate(stock) -> float:
    """5년 배당 성장률 CAGR 계산"""
    try:
        hist = stock.dividends
        if hist.empty:
            return 0
        hist = hist.resample("YE").sum()
        if len(hist) < 3:
            return 0
        recent = float(hist.iloc[-1])
        past = float(hist.iloc[-min(5, len(hist))])
        years = min(5, len(hist) - 1)
        if past <= 0 or recent <= 0:
            return 0
        cagr = (recent / past) ** (1 / years) - 1
        return round(cagr * 100, 2)
    except:
        return 0


def fetch_all_stocks(tickers: list) -> list:
    with ThreadPoolExecutor(max_workers=8) as executor:
        results = list(executor.map(fetch_stock_info, tickers))
    return [r for r in results if r["price"] > 0]


def fetch_price_history(tickers: list, period: str = "3y") -> pd.DataFrame:
    try:
        data = yf.download(tickers, period=period, auto_adjust=True, progress=False)
        if len(tickers) == 1:
            return data[["Close"]].rename(columns={"Close": tickers[0]})
        return data["Close"]
    except:
        return pd.DataFrame()
