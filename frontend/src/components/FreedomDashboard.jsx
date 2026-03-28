import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function FreedomDashboard({ freedomData, simData, params }) {
  const [count, setCount] = useState(0);

  const target = freedomData?.monthly_dividend_at_freedom || 0;
  const achieved = freedomData?.achieved;
  const years = freedomData?.years || 0;
  const months = freedomData?.months || 0;
  const portfolioAtFreedom = freedomData?.portfolio_value_at_freedom || 0;

  useEffect(() => {
    if (!target) return;
    let step = 0;
    const steps = 80;
    const timer = setInterval(() => {
      step++;
      const eased = 1 - Math.pow(1 - step / steps, 3);
      setCount(Math.floor((params.targetIncome || 0) * eased));
      if (step >= steps) { setCount(params.targetIncome || 0); clearInterval(timer); }
    }, 1500 / steps);
    return () => clearInterval(timer);
  }, [target]);

  const progressPct = achieved
    ? 100
    : Math.min(99, ((params.initialCapital / (freedomData?.required_capital || 1)) * 100));

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'20px' }}>

      {/* D-Day 카운트다운 메인 카드 */}
      <motion.div
        initial={{ opacity:0, scale:.9 }}
        animate={{ opacity:1, scale:1 }}
        className="card"
        style={{
          padding:'32px', textAlign:'center',
          border: achieved ? '1px solid #ffd700' : '1px solid rgba(0,255,65,.3)',
          boxShadow: achieved ? '0 0 40px rgba(255,215,0,.2)' : '0 0 20px rgba(0,255,65,.08)',
        }}>

        <div style={{ fontSize:'11px', letterSpacing:'4px', color:'rgba(0,255,65,.4)', marginBottom:'16px' }}>
          경제적 자유까지
        </div>

        {achieved ? (
          <div>
            <div className="neon-gold pulse" style={{ fontSize:'80px', fontWeight:900, lineHeight:1 }}>
              🏆
            </div>
            <div className="neon-gold" style={{ fontSize:'28px', fontWeight:700, marginTop:'12px' }}>
              이미 달성 가능!
            </div>
          </div>
        ) : (
          <div>
            <div style={{ display:'flex', justifyContent:'center', alignItems:'baseline', gap:'8px', marginBottom:'8px' }}>
              <span className="neon-gold pulse" style={{ fontSize:'72px', fontWeight:900, letterSpacing:'-2px' }}>
                {years}
              </span>
              <span style={{ fontSize:'24px', color:'rgba(255,215,0,.6)' }}>년</span>
              {months > 0 && <>
                <span className="neon-gold" style={{ fontSize:'48px', fontWeight:700 }}>{months}</span>
                <span style={{ fontSize:'18px', color:'rgba(255,215,0,.6)' }}>개월</span>
              </>}
            </div>
            <div style={{ fontSize:'13px', color:'rgba(0,255,65,.5)', letterSpacing:'2px' }}>후 경제적 자유 달성</div>
          </div>
        )}

        {/* 진행률 바 */}
        <div style={{ marginTop:'24px' }}>
          <div style={{ display:'flex', justifyContent:'space-between', fontSize:'10px', color:'rgba(0,255,65,.4)', marginBottom:'6px' }}>
            <span>현재 자산 / 목표 자산</span>
            <span>{progressPct.toFixed(1)}%</span>
          </div>
          <div className="progress-bar" style={{ height:'8px', borderRadius:'4px' }}>
            <motion.div
              className="progress-fill"
              initial={{ width:0 }}
              animate={{ width:`${progressPct}%` }}
              transition={{ duration:1.5, ease:'easeOut' }}
              style={{ height:'100%', borderRadius:'4px' }}
            />
          </div>
        </div>
      </motion.div>

      {/* 핵심 지표 3개 */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'12px' }}>
        {[
          {
            label:'목표 월 배당금',
            value:`${(params.targetIncome/10000).toLocaleString()}만원`,
            sub:'세후',
            color:'#ffd700',
          },
          {
            label:'달성 시 월 배당금',
            value:`${(target/10000).toFixed(0)}만원`,
            sub:`포트폴리오 ${(portfolioAtFreedom/100000000).toFixed(1)}억원`,
            color:'#00ff41',
          },
          {
            label:'필요 투자금 (역산)',
            value:`${(freedomData?.required_capital/100000000 || 0).toFixed(1)}억원`,
            sub:`배당수익률 ${(params.dividendYield*100).toFixed(1)}% 기준`,
            color:'#00d4ff',
          },
        ].map((item, i) => (
          <motion.div key={i}
            initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:.2+i*.1 }}
            className="card"
            style={{ padding:'20px', textAlign:'center' }}>
            <div style={{ fontSize:'10px', color:'rgba(0,255,65,.4)', letterSpacing:'2px', marginBottom:'10px' }}>
              {item.label}
            </div>
            <div style={{ fontSize:'22px', fontWeight:700, color:item.color, textShadow:`0 0 12px ${item.color}` }}>
              {item.value}
            </div>
            <div style={{ fontSize:'10px', color:'rgba(0,255,65,.3)', marginTop:'6px' }}>
              {item.sub}
            </div>
          </motion.div>
        ))}
      </div>

      {/* 연도별 배당금 성장 타임라인 */}
      {simData && simData.length > 0 && (
        <motion.div
          initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:.5 }}
          className="card" style={{ padding:'24px' }}>
          <div style={{ fontSize:'11px', letterSpacing:'3px', color:'rgba(0,255,65,.4)', marginBottom:'16px' }}>
            연도별 월 배당금 성장
          </div>
          <div style={{ display:'flex', gap:'8px', overflowX:'auto', paddingBottom:'8px' }}>
            {simData.map((d, i) => {
              const pct = Math.min(100, (d.monthly_dividend / params.targetIncome) * 100);
              const reached = d.monthly_dividend >= params.targetIncome;
              return (
                <div key={i} style={{ minWidth:'70px', textAlign:'center' }}>
                  <div style={{
                    height:'80px', display:'flex', alignItems:'flex-end', justifyContent:'center', marginBottom:'6px',
                  }}>
                    <motion.div
                      initial={{ height:0 }}
                      animate={{ height:`${pct}%` }}
                      transition={{ delay:.6+i*.05, duration:.6 }}
                      style={{
                        width:'28px',
                        background: reached
                          ? 'linear-gradient(0deg,#ffd700,#ff8800)'
                          : 'linear-gradient(0deg,#00ff41,#00d4ff)',
                        boxShadow: reached ? '0 0 12px rgba(255,215,0,.5)' : '0 0 8px rgba(0,255,65,.4)',
                        borderRadius:'2px 2px 0 0',
                        position:'relative',
                        minHeight:'4px',
                      }}
                    />
                  </div>
                  <div style={{ fontSize:'10px', color: reached ? '#ffd700' : 'rgba(0,255,65,.6)', fontWeight: reached ? 700 : 400 }}>
                    {d.year}년
                  </div>
                  <div style={{ fontSize:'9px', color:'rgba(0,255,65,.4)', marginTop:'2px' }}>
                    {(d.monthly_dividend/10000).toFixed(0)}만
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ fontSize:'10px', color:'rgba(255,215,0,.5)', marginTop:'8px' }}>
            🏆 금색 = 목표 달성
          </div>
        </motion.div>
      )}
    </div>
  );
}
