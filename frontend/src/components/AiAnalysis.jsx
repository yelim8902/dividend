import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function AiAnalysis({ tickers, autoStats, invest, goal, freedomResult, simResult, lifeEvents }) {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState('');
  const [available, setAvailable] = useState(true);
  const [done, setDone] = useState(false);

  const analyze = async () => {
    setLoading(true);
    setAnalysis('');
    try {
      const finalData = simResult?.simulation?.[simResult.simulation.length - 1];
      const res = await axios.post(`${API}/api/analyze`, {
        tickers,
        dividend_yield:      autoStats.dividendYield,
        dividend_growth_rate: autoStats.dividendGrowthRate,
        initial_capital:     invest.initialCapital,
        monthly_contrib:     invest.monthlyContrib,
        target_income:       goal.targetIncome,
        freedom_years:       freedomResult?.years ?? null,
        freedom_months:      freedomResult?.months ?? null,
        final_portfolio:     finalData?.portfolio_value ?? null,
        final_monthly_div:   finalData?.monthly_dividend ?? null,
        life_events:         lifeEvents,
      });
      setAnalysis(res.data.analysis);
      setAvailable(res.data.available);
      setDone(true);
    } catch {
      setAnalysis('AI 분석 연결에 실패했습니다. 백엔드를 확인해주세요.');
      setDone(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {!done ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', padding: '16px 0' }}>
          <div style={{ fontSize: '13px', color: 'var(--muted)', textAlign: 'center', lineHeight: 1.8 }}>
            선택한 종목, 목표, 인생 이벤트를 종합해<br />
            <span className="t-cyan">Claude AI</span>가 맞춤 분석을 제공합니다.
          </div>
          <button className="btn btn-cyan" onClick={analyze} disabled={loading}
            style={{ padding: '12px 32px', fontSize: '13px', letterSpacing: '2px' }}>
            {loading
              ? <span>AI 분석 중<span className="blink">...</span></span>
              : '🤖  AI 포트폴리오 분석 받기'}
          </button>
        </div>
      ) : (
        <AnimatePresence>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            {/* AI 배지 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{
                padding: '3px 10px', fontSize: '10px', letterSpacing: '2px',
                border: '1px solid var(--cyan)', color: 'var(--cyan)',
              }}>
                CLAUDE AI
              </div>
              <span style={{ fontSize: '10px', color: 'var(--dim)' }}>포트폴리오 분석 결과</span>
            </div>

            {/* 분석 텍스트 */}
            <div style={{
              fontSize: '14px', lineHeight: 2, color: 'rgba(0,255,65,0.85)',
              padding: '20px', background: 'rgba(0,212,255,0.04)',
              border: '1px solid rgba(0,212,255,0.15)',
              whiteSpace: 'pre-wrap',
            }}>
              {analysis}
            </div>

            {/* 다시 분석 */}
            <button onClick={() => { setDone(false); setAnalysis(''); }}
              style={{ marginTop: '12px', background: 'transparent', border: 'none', color: 'var(--dim)', fontSize: '11px', cursor: 'pointer', fontFamily: 'JetBrains Mono,monospace' }}>
              ↻ 다시 분석
            </button>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
