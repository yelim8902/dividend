import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function FreedomDashboard({ freedomData, simData, params }) {
  const [countTarget, setCountTarget] = useState(0);

  const achieved     = freedomData?.achieved === true;
  const years        = freedomData?.years  ?? 0;
  const months       = freedomData?.months ?? 0;
  const tooLong      = !achieved && years >= 40;
  const portfolioVal = freedomData?.portfolio_value_at_freedom ?? 0;
  const monthlyDiv   = freedomData?.monthly_dividend_at_freedom ?? 0;
  const required     = freedomData?.required_capital ?? 0;
  const delayMonths  = freedomData?.life_event_delay_months ?? 0;

  // 현재 달성률 (초기 자산 / 필요 자산)
  const progressPct = required > 0
    ? Math.min(100, (params.initialCapital / required) * 100)
    : 0;

  // 목표 금액 카운터 애니메이션
  useEffect(() => {
    const target = params.targetIncome || 0;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      const eased = 1 - Math.pow(1 - step / 60, 3);
      setCountTarget(Math.floor(target * eased));
      if (step >= 60) { setCountTarget(target); clearInterval(timer); }
    }, 1200 / 60);
    return () => clearInterval(timer);
  }, [params.targetIncome]);

  // 상태 결정
  const status = achieved && years === 0
    ? 'now'       // 지금 당장 달성
    : achieved
    ? 'reachable' // N년 후 달성
    : tooLong
    ? 'hard'      // 40년 내 달성 어려움
    : 'reachable';

  const statusConfig = {
    now:       { color: '#ffd700', icon: '🏆', title: '이미 달성!',         sub: '현재 조건으로 목표를 달성했습니다' },
    reachable: { color: '#00ff41', icon: '🎯', title: `${years}년 ${months > 0 ? months + '개월' : ''} 후`, sub: '꾸준히 투자하면 달성 가능합니다' },
    hard:      { color: '#ff8800', icon: '⚠️', title: '40년 내 달성 어려움', sub: '목표 금액을 낮추거나 투자금을 늘려보세요' },
  }[status];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* 메인 D-Day 카드 */}
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="card"
        style={{
          padding: '32px', textAlign: 'center',
          border: `1px solid ${statusConfig.color}50`,
          boxShadow: `0 0 30px ${statusConfig.color}15`,
        }}>
        <div className="t-label" style={{ marginBottom: '12px' }}>경제적 자유까지</div>

        <div style={{ fontSize: '64px', lineHeight: 1, marginBottom: '8px' }}>{statusConfig.icon}</div>

        <div style={{ fontSize: 'clamp(28px, 5vw, 48px)', fontWeight: 900, color: statusConfig.color, textShadow: `0 0 20px ${statusConfig.color}`, marginBottom: '6px' }}>
          {statusConfig.title}
        </div>
        <div style={{ fontSize: '13px', color: 'var(--muted)', marginBottom: '24px' }}>
          {statusConfig.sub}
        </div>

        {/* 인생 이벤트 지연 표시 */}
        {delayMonths > 0 && (
          <div style={{ padding: '8px 16px', background: 'rgba(255,136,0,0.08)', border: '1px solid rgba(255,136,0,0.2)', fontSize: '11px', color: 'var(--orange)', marginBottom: '20px' }}>
            ⚠ 인생 이벤트로 약 {Math.floor(delayMonths/12) > 0 ? `${Math.floor(delayMonths/12)}년 ` : ''}{delayMonths % 12}개월 지연 반영됨
          </div>
        )}

        {/* 현재 달성률 */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--muted)', marginBottom: '6px' }}>
            <span>현재 자산으로 목표 달성률</span>
            <span style={{ color: statusConfig.color, fontWeight: 700 }}>{progressPct.toFixed(1)}%</span>
          </div>
          <div className="progress" style={{ height: '8px' }}>
            <motion.div className="progress-fill"
              initial={{ width: 0 }} animate={{ width: `${progressPct}%` }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
              style={{ background: `linear-gradient(90deg, ${statusConfig.color}, ${statusConfig.color}88)` }}
            />
          </div>
        </div>
      </motion.div>

      {/* 핵심 지표 3개 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
        {[
          {
            label: '목표 월 배당금',
            value: `${(countTarget / 10000).toFixed(0)}만원`,
            sub: '세후 기준',
            color: 'var(--gold)',
          },
          {
            label: required > 0 ? '필요 투자금 (역산)' : '달성 시 포트폴리오',
            value: required > 0
              ? `${(required / 100000000).toFixed(1)}억원`
              : `${(portfolioVal / 100000000).toFixed(1)}억원`,
            sub: `배당수익률 ${(params.dividendYield * 100).toFixed(1)}% 기준`,
            color: 'var(--cyan)',
          },
          {
            label: '달성 시 월 배당금',
            value: monthlyDiv > 0 ? `${(monthlyDiv / 10000).toFixed(0)}만원` : '-',
            sub: achieved ? '목표 달성!' : `${years}년 후`,
            color: achieved ? 'var(--gold)' : 'var(--green)',
          },
        ].map((item, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.1 }}
            className="card" style={{ padding: '18px', textAlign: 'center' }}>
            <div className="t-label" style={{ marginBottom: '8px' }}>{item.label}</div>
            <div style={{ fontSize: '20px', fontWeight: 700, color: item.color, textShadow: `0 0 10px ${item.color}` }}>
              {item.value}
            </div>
            <div style={{ fontSize: '10px', color: 'var(--dim)', marginTop: '4px' }}>{item.sub}</div>
          </motion.div>
        ))}
      </div>

      {/* 연도별 월 배당금 바 타임라인 */}
      {simData && simData.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="card" style={{ padding: '20px' }}>
          <div className="t-label" style={{ marginBottom: '16px' }}>연도별 월 배당금 성장</div>
          <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '8px', alignItems: 'flex-end', height: '100px' }}>
            {simData.map((d, i) => {
              const pct = Math.min(100, (d.monthly_dividend / Math.max(params.targetIncome, 1)) * 100);
              const reached = d.monthly_dividend >= params.targetIncome;
              return (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '44px', flex: '1' }}>
                  <div style={{ fontSize: '9px', color: reached ? 'var(--gold)' : 'var(--dim)', marginBottom: '3px', whiteSpace: 'nowrap' }}>
                    {(d.monthly_dividend / 10000).toFixed(0)}만
                  </div>
                  <motion.div
                    initial={{ height: 0 }} animate={{ height: `${Math.max(pct, 3)}%` }}
                    transition={{ delay: 0.6 + i * 0.04, duration: 0.5 }}
                    style={{
                      width: '100%',
                      background: reached
                        ? 'linear-gradient(0deg, #ffd700, #ff8800)'
                        : 'linear-gradient(0deg, #00ff41, #00d4ff)',
                      boxShadow: reached ? '0 0 8px rgba(255,215,0,.5)' : '0 0 4px rgba(0,255,65,.3)',
                      borderRadius: '2px 2px 0 0',
                      minHeight: '3px',
                    }}
                  />
                  <div style={{ fontSize: '9px', color: 'var(--dim)', marginTop: '3px' }}>{d.year}년</div>
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: '16px', marginTop: '10px', fontSize: '10px' }}>
            <span style={{ color: 'var(--green)' }}>■ 목표 미달</span>
            <span style={{ color: 'var(--gold)' }}>■ 목표 달성</span>
            <span style={{ color: 'var(--muted)', marginLeft: 'auto' }}>목표: {(params.targetIncome / 10000).toFixed(0)}만원/월</span>
          </div>
        </motion.div>
      )}

      {/* 달성 어려울 때 조언 */}
      {tooLong && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
          className="card" style={{ padding: '20px', border: '1px solid rgba(255,136,0,0.25)' }}>
          <div style={{ fontSize: '11px', color: 'var(--orange)', letterSpacing: '2px', marginBottom: '14px' }}>💡 달성을 앞당기려면</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { action: '월 적립금 2배로 늘리기', effect: '달성 기간 약 30% 단축' },
              { action: '목표 월 배당금 낮추기', effect: `${(params.targetIncome * 0.7 / 10000).toFixed(0)}만원으로 낮추면 훨씬 빨라짐` },
              { action: '배당수익률 높은 종목 편입', effect: 'VZ, T, O 등 고배당 추가 검토' },
            ].map((tip, i) => (
              <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <span style={{ color: 'var(--orange)', fontSize: '11px', flexShrink: 0 }}>→</span>
                <div>
                  <div style={{ fontSize: '12px', color: 'rgba(0,255,65,.8)', fontWeight: 700 }}>{tip.action}</div>
                  <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '2px' }}>{tip.effect}</div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
