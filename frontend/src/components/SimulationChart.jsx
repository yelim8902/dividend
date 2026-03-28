import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Legend,
} from 'recharts';

const fmt만 = (v) => `${(v / 10000).toFixed(0)}만`;
const fmt억 = (v) => v >= 100000000 ? `${(v / 100000000).toFixed(1)}억` : `${(v / 10000).toFixed(0)}만`;

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background:'rgba(5,10,5,.97)', border:'1px solid rgba(0,255,65,.3)',
      padding:'12px 16px', fontSize:'11px', minWidth:'160px',
    }}>
      <div style={{ color:'rgba(0,255,65,.5)', marginBottom:'8px' }}>{label}년차</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color:p.color, marginBottom:'3px' }}>
          {p.name}: {fmt억(p.value)}
        </div>
      ))}
    </div>
  );
};

export default function SimulationChart({ simData, portfolioStats, targetIncome, initialCapital }) {
  if (!simData || simData.length === 0) return null;

  const finalData = simData[simData.length - 1];
  const totalReturn = ((finalData.portfolio_value - initialCapital) / initialCapital * 100).toFixed(0);

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'20px' }}>

      {/* 요약 지표 */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'12px' }}>
        {[
          { label:'최종 자산', value:fmt억(finalData.portfolio_value), color:'#ffd700' },
          { label:`${simData.length}년 후 월배당`, value:fmt만(finalData.monthly_dividend), color:'#00ff41' },
          { label:'배당수익률 (최종)', value:`${finalData.dividend_yield?.toFixed(2)}%`, color:'#00d4ff' },
          { label:'총 수익률', value:`+${totalReturn}%`, color:'#00ff41' },
        ].map((item, i) => (
          <motion.div key={i}
            initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*.1 }}
            className="card" style={{ padding:'16px', textAlign:'center' }}>
            <div style={{ fontSize:'10px', color:'rgba(0,255,65,.4)', letterSpacing:'2px', marginBottom:'8px' }}>{item.label}</div>
            <div className="count-up" style={{ fontSize:'20px', fontWeight:700, color:item.color, textShadow:`0 0 10px ${item.color}` }}>
              {item.value}
            </div>
          </motion.div>
        ))}
      </div>

      {/* 자산 성장 차트 */}
      <motion.div
        initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:.3 }}
        className="card" style={{ padding:'24px' }}>
        <div style={{ fontSize:'11px', letterSpacing:'3px', color:'rgba(0,255,65,.4)', marginBottom:'20px' }}>
          자산 성장 곡선
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={simData}>
            <defs>
              <linearGradient id="portGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00ff41" stopOpacity={.4}/>
                <stop offset="95%" stopColor="#00ff41" stopOpacity={.02}/>
              </linearGradient>
              <linearGradient id="divGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ffd700" stopOpacity={.3}/>
                <stop offset="95%" stopColor="#ffd700" stopOpacity={.02}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,255,65,.07)" />
            <XAxis dataKey="year" tick={{ fill:'rgba(0,255,65,.45)', fontSize:10 }} axisLine={false} tickLine={false} tickFormatter={v=>`${v}년`} />
            <YAxis tick={{ fill:'rgba(0,255,65,.45)', fontSize:10 }} axisLine={false} tickLine={false} tickFormatter={fmt억} width={60} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="portfolio_value" name="총 자산" stroke="#00ff41" strokeWidth={2} fill="url(#portGrad)" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* 월 배당금 성장 + 목표선 */}
      <motion.div
        initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:.4 }}
        className="card" style={{ padding:'24px' }}>
        <div style={{ fontSize:'11px', letterSpacing:'3px', color:'rgba(0,255,65,.4)', marginBottom:'20px' }}>
          월 배당금 성장 (세후)
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={simData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,255,65,.07)" />
            <XAxis dataKey="year" tick={{ fill:'rgba(0,255,65,.45)', fontSize:10 }} axisLine={false} tickLine={false} tickFormatter={v=>`${v}년`} />
            <YAxis tick={{ fill:'rgba(0,255,65,.45)', fontSize:10 }} axisLine={false} tickLine={false} tickFormatter={fmt만} width={60} />
            <Tooltip
              formatter={v => [`${fmt만(v)}원`, '월 배당금']}
              contentStyle={{ background:'rgba(5,10,5,.97)', border:'1px solid rgba(0,255,65,.3)', fontFamily:'JetBrains Mono' }}
              labelStyle={{ color:'rgba(0,255,65,.5)' }}
              itemStyle={{ color:'#ffd700' }}
            />
            {targetIncome && (
              <ReferenceLine y={targetIncome} stroke="#ff8800" strokeDasharray="5 3" strokeWidth={1.5}
                label={{ value:`목표 ${fmt만(targetIncome)}`, fill:'#ff8800', fontSize:10, position:'insideTopRight' }} />
            )}
            <Bar dataKey="monthly_dividend" name="월 배당금" radius={[2,2,0,0]}
              fill="url(#barGrad)"
              style={{ filter:'drop-shadow(0 0 4px rgba(255,215,0,.4))' }}>
              {simData.map((d, i) => (
                <rect key={i} fill={d.monthly_dividend >= (targetIncome||Infinity) ? '#ffd700' : '#00d4ff'} />
              ))}
            </Bar>
            <defs>
              <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00d4ff" />
                <stop offset="100%" stopColor="#00ff41" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* 포트폴리오 통계 */}
      {portfolioStats && (
        <motion.div
          initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:.5 }}
          className="card" style={{ padding:'20px' }}>
          <div style={{ fontSize:'11px', letterSpacing:'3px', color:'rgba(0,255,65,.4)', marginBottom:'14px' }}>
            포트폴리오 분석
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'16px' }}>
            {[
              { label:'가중평균 배당수익률', value:`${portfolioStats.weighted_yield?.toFixed(2)}%`, color:'#ffd700' },
              { label:'평균 배당 성장률 (DGR)', value:`+${portfolioStats.weighted_dgr?.toFixed(1)}%/년`, color:'#00ff41' },
              { label:'예상 연 수익률', value:`${portfolioStats.annual_return?.toFixed(1)}%`, color:'#00d4ff' },
            ].map((item, i) => (
              <div key={i} style={{ textAlign:'center' }}>
                <div style={{ fontSize:'10px', color:'rgba(0,255,65,.4)', marginBottom:'6px' }}>{item.label}</div>
                <div style={{ fontSize:'18px', fontWeight:700, color:item.color }}>{item.value}</div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
