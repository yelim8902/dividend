import numpy as np
import pandas as pd
from scipy.optimize import minimize
from typing import Optional


def optimize_portfolio(
    returns: pd.DataFrame,
    risk_profile: str = "moderate",
    max_weight: float = 0.4,
) -> dict:
    """Markowitz 평균-분산 최적화"""
    tickers = returns.columns.tolist()
    n = len(tickers)
    if n == 0:
        return {}

    mu = returns.mean() * 252
    cov = returns.cov() * 252

    constraints = [{"type": "eq", "fun": lambda w: np.sum(w) - 1}]
    bounds = [(0.01, max_weight)] * n
    w0 = np.ones(n) / n

    def portfolio_vol(w):
        return np.sqrt(w @ cov.values @ w)

    def neg_sharpe(w, rf=0.04):
        ret = w @ mu.values
        vol = portfolio_vol(w)
        return -(ret - rf) / vol if vol > 0 else 0

    def neg_return(w):
        return -(w @ mu.values)

    obj = {
        "conservative": portfolio_vol,
        "moderate": neg_sharpe,
        "aggressive": neg_return,
    }.get(risk_profile, neg_sharpe)

    res = minimize(obj, w0, method="SLSQP", bounds=bounds, constraints=constraints)

    if not res.success:
        weights = np.ones(n) / n
    else:
        weights = res.x
        weights = np.maximum(weights, 0)
        weights /= weights.sum()

    port_ret = float(weights @ mu.values)
    port_vol = float(portfolio_vol(weights))
    sharpe = (port_ret - 0.04) / port_vol if port_vol > 0 else 0

    return {
        "weights": {t: round(float(w), 4) for t, w in zip(tickers, weights)},
        "expected_return": round(port_ret * 100, 2),
        "volatility": round(port_vol * 100, 2),
        "sharpe_ratio": round(sharpe, 3),
    }


def simulate_portfolio_growth(
    initial_capital: float,
    monthly_contribution: float,
    annual_return: float,
    dividend_yield: float,
    dividend_growth_rate: float,
    years: int,
    tax_rate: float = 0.154,
    reinvest_dividends: bool = True,
) -> list:
    """
    월별 포트폴리오 성장 시뮬레이션
    - 복리 적용
    - 배당 성장률 반영
    - 배당소득세 반영
    """
    results = []
    portfolio_value = initial_capital
    monthly_rate = annual_return / 12
    current_yield = dividend_yield

    for month in range(1, years * 12 + 1):
        # 매월 적립
        portfolio_value += monthly_contribution

        # 주가 상승분 (배당 제외 자본 수익)
        capital_gain_rate = max(0, annual_return - dividend_yield) / 12
        portfolio_value *= (1 + capital_gain_rate)

        # 월 배당금
        monthly_div = portfolio_value * (current_yield / 12)
        after_tax_div = monthly_div * (1 - tax_rate)

        if reinvest_dividends:
            portfolio_value += after_tax_div

        # 배당 성장률 반영 (연 1회)
        if month % 12 == 0:
            current_yield *= (1 + dividend_growth_rate / 100)
            current_yield = min(current_yield, 0.15)  # 15% 상한선

        year = (month - 1) // 12 + 1
        annual_dividend = portfolio_value * current_yield * (1 - tax_rate)
        monthly_dividend = annual_dividend / 12

        if month % 12 == 0 or month == 1:
            results.append({
                "month": month,
                "year": year,
                "portfolio_value": round(portfolio_value, 0),
                "monthly_dividend": round(monthly_dividend, 0),
                "annual_dividend": round(annual_dividend, 0),
                "dividend_yield": round(current_yield * 100, 2),
            })

    return results


def calc_freedom_date(
    target_monthly_income: float,
    initial_capital: float,
    monthly_contribution: float,
    dividend_yield: float,
    dividend_growth_rate: float,
    annual_return: float,
    tax_rate: float = 0.154,
    max_years: int = 40,
) -> dict:
    """경제적 자유 달성 시점 계산"""
    portfolio_value = initial_capital
    monthly_rate = max(0, annual_return - dividend_yield) / 12
    current_yield = dividend_yield

    for month in range(1, max_years * 12 + 1):
        portfolio_value += monthly_contribution
        portfolio_value *= (1 + monthly_rate)

        monthly_div = portfolio_value * (current_yield / 12) * (1 - tax_rate)

        if month % 12 == 0:
            current_yield *= (1 + dividend_growth_rate / 100)
            current_yield = min(current_yield, 0.15)

        if monthly_div >= target_monthly_income:
            years = month // 12
            months = month % 12
            return {
                "achieved": True,
                "total_months": month,
                "years": years,
                "months": months,
                "portfolio_value_at_freedom": round(portfolio_value, 0),
                "monthly_dividend_at_freedom": round(monthly_div, 0),
            }

    return {
        "achieved": False,
        "total_months": max_years * 12,
        "years": max_years,
        "months": 0,
        "portfolio_value_at_freedom": round(portfolio_value, 0),
        "monthly_dividend_at_freedom": round(portfolio_value * dividend_yield / 12 * (1 - tax_rate), 0),
    }


def calc_required_capital(
    target_monthly_income: float,
    dividend_yield: float,
    tax_rate: float = 0.154,
) -> float:
    """목표 월 배당 달성에 필요한 투자금 역산"""
    net_yield = dividend_yield * (1 - tax_rate)
    if net_yield <= 0:
        return 0
    annual_target = target_monthly_income * 12
    return round(annual_target / net_yield, 0)
