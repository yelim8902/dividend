import { motion } from 'framer-motion';

const MONTHS = ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'];

// 종목별 배당 지급 월 (폴백용)
const DIV_MONTHS = {
  KO:[3,6,9,12], PG:[2,5,8,11], JNJ:[3,6,9,12], MMM:[3,6,9,12],
  PEP:[1,3,6,9], T:[2,5,8,11], VZ:[2,5,8,11], XOM:[3,6,9,12],
  CVX:[3,6,9,12], MSFT:[3,6,9,12], AAPL:[2,5,8,11], V:[3,6,9,12],
  JPM:[1,4,7,10], BLK:[3,6,9,12], D:[3,6,9,12], SO:[3,6,9,12],
  ABT:[2,5,8,11], CL:[3,6,9,12], SCHD:[3,6,9,12], VYM:[3,6,9,12],
  HDV:[3,6,9,12], DGRO:[3,6,9,12], DVY:[3,6,9,12],
  // 월배당
  O:[1,2,3,4,5,6,7,8,9,10,11,12],
  MAIN:[1,2,3,4,5,6,7,8,9,10,11,12],
  STAG:[1,2,3,4,5,6,7,8,9,10,11,12],
};

export default function DividendCalendar({ selectedTickers, stocksData }) {
  // 월별로 배당 나오는 종목 정리
  const monthlyMap = Array.from({ length: 12 }, (_, i) => {
    const m = i + 1;
    const tickers = selectedTickers.filter(t => {
      const stock = stocksData?.find(s => s.ticker === t);
      const months = stock?.dividend_months || DIV_MONTHS[t] || [3,6,9,12];
      return months.includes(m);
    });
    const isMonthly = tickers.some(t => {
      const months = DIV_MONTHS[t] || [];
      return months.length === 12;
    });
    return { month: m, label: MONTHS[i], tickers, isMonthly };
  });

  // 월 배당금 추정 (종목별 비중 * 배당수익률 / 12)
  const estMonthlyDiv = (monthData) => {
    return monthData.tickers.reduce((sum, t) => {
      const stock = stocksData?.find(s => s.ticker === t);
      if (!stock) return sum;
      return sum + (stock.annual_dividend || 0) / 12;
    }, 0);
  };

  const maxDiv = Math.max(...monthlyMap.map(m => estMonthlyDiv(m)), 1);

  return (
    <div>
      <div style={{ fontSize:'11px', letterSpacing:'3px', color:'rgba(0,255,65,.4)', marginBottom:'20px' }}>
        선택 종목 배당 지급 캘린더
      </div>

      {/* 12개월 그리드 */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'12px', marginBottom:'24px' }}>
        {monthlyMap.map((m, i) => {
          const div = estMonthlyDiv(m);
          const hasDiv = m.tickers.length > 0;
          const barPct = (div / maxDiv) * 100;

          return (
            <motion.div key={m.month}
              initial={{ opacity:0, y:10 }}
              animate={{ opacity:1, y:0 }}
              transition={{ delay: i * 0.04 }}
              className={`card ${m.isMonthly ? 'monthly' : hasDiv ? 'has-div' : ''}`}
              style={{ padding:'14px' }}>

              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'10px' }}>
                <div style={{
                  fontSize:'16px', fontWeight:700,
                  color: m.isMonthly ? '#ffd700' : hasDiv ? '#00ff41' : 'rgba(0,255,65,.25)',
                  textShadow: hasDiv ? `0 0 8px ${m.isMonthly ? '#ffd700' : '#00ff41'}` : 'none',
                }}>
                  {m.label}
                </div>
                {m.tickers.length > 0 && (
                  <div style={{
                    fontSize:'10px', fontWeight:700,
                    color: m.isMonthly ? '#ffd700' : '#00d4ff',
                  }}>
                    {m.tickers.length}종목
                  </div>
                )}
              </div>

              {/* 배당 바 */}
              {hasDiv && (
                <div style={{ marginBottom:'8px' }}>
                  <div className="progress-bar" style={{ height:'4px', borderRadius:'2px' }}>
                    <motion.div
                      className="progress-fill"
                      initial={{ width:0 }}
                      animate={{ width:`${barPct}%` }}
                      transition={{ delay:.5+i*.04, duration:.8 }}
                      style={{
                        height:'100%', borderRadius:'2px',
                        background: m.isMonthly
                          ? 'linear-gradient(90deg,#ffd700,#ff8800)'
                          : 'linear-gradient(90deg,#00ff41,#00d4ff)',
                      }}
                    />
                  </div>
                </div>
              )}

              {/* 종목 태그들 */}
              <div style={{ display:'flex', flexWrap:'wrap', gap:'4px' }}>
                {m.tickers.map(t => (
                  <span key={t} style={{
                    padding:'2px 5px', fontSize:'9px',
                    border:`1px solid ${m.isMonthly ? 'rgba(255,215,0,.3)' : 'rgba(0,255,65,.25)'}`,
                    color: m.isMonthly ? 'rgba(255,215,0,.8)' : 'rgba(0,255,65,.7)',
                  }}>
                    {t}
                  </span>
                ))}
                {!hasDiv && (
                  <span style={{ fontSize:'10px', color:'rgba(0,255,65,.2)' }}>배당 없음</span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* 월별 배당 흐름 요약 */}
      <div className="card" style={{ padding:'20px' }}>
        <div style={{ fontSize:'11px', letterSpacing:'3px', color:'rgba(0,255,65,.4)', marginBottom:'16px' }}>
          배당 수령 패턴 분석
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'16px' }}>
          {[
            {
              label:'월배당 종목',
              tickers: selectedTickers.filter(t => (DIV_MONTHS[t]||[]).length === 12),
              color:'#ffd700',
              desc:'매달 배당',
            },
            {
              label:'분기배당 종목',
              tickers: selectedTickers.filter(t => {
                const m = DIV_MONTHS[t] || [3,6,9,12];
                return m.length === 4;
              }),
              color:'#00ff41',
              desc:'3개월마다',
            },
            {
              label:'빈 달',
              tickers: [],
              value: monthlyMap.filter(m => m.tickers.length === 0).map(m => m.label).join(', ') || '없음',
              color:'rgba(0,255,65,.3)',
              desc:'배당 없는 달',
            },
          ].map((item, i) => (
            <div key={i}>
              <div style={{ fontSize:'10px', color:'rgba(0,255,65,.4)', marginBottom:'6px' }}>{item.label}</div>
              {item.tickers !== undefined ? (
                <div style={{ display:'flex', flexWrap:'wrap', gap:'4px' }}>
                  {item.tickers.length > 0
                    ? item.tickers.map(t => (
                        <span key={t} style={{ padding:'2px 6px', fontSize:'10px', border:`1px solid ${item.color}40`, color:item.color }}>
                          {t}
                        </span>
                      ))
                    : <span style={{ fontSize:'11px', color:'rgba(0,255,65,.3)' }}>없음</span>
                  }
                </div>
              ) : (
                <div style={{ fontSize:'12px', color:item.color }}>{item.value}</div>
              )}
              <div style={{ fontSize:'10px', color:'rgba(0,255,65,.3)', marginTop:'4px' }}>{item.desc}</div>
            </div>
          ))}
        </div>

        {/* 팁 */}
        <div style={{
          marginTop:'16px', padding:'12px',
          background:'rgba(0,212,255,.05)', border:'1px solid rgba(0,212,255,.15)',
          fontSize:'12px', color:'rgba(0,212,255,.7)', lineHeight:1.8,
        }}>
          💡 <strong style={{ color:'#00d4ff' }}>매달 배당 전략</strong>: 월배당(O, MAIN) + 분기배당 엇갈리게 조합하면 매월 현금흐름 확보 가능
        </div>
      </div>
    </div>
  );
}
