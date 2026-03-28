import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import MatrixBg from './components/MatrixBg';
import StockSelector from './components/StockSelector';
import BeginnerGuide from './components/BeginnerGuide';
import LifeEvents from './components/LifeEvents';
import FreedomDashboard from './components/FreedomDashboard';
import DividendCalendar from './components/DividendCalendar';
import SimulationChart from './components/SimulationChart';
import AiAnalysis from './components/AiAnalysis';
import './App.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function App() {
  const [selected, setSelected]           = useState([]);
  const [allStocks, setAllStocks]         = useState([]);   // 전체 종목 데이터
  const [lifeEvents, setLifeEvents]       = useState([]);
  const [loading, setLoading]             = useState(false);
  const [result, setResult]               = useState(null);
  const [freedomResult, setFreedomResult] = useState(null);
  const [error, setError]                 = useState('');
  const resultRef = useRef(null);

  // ── 사용자 목표 (받고 싶은 돈)
  const [goal, setGoal] = useState({
    targetIncome: 3000000,   // 목표 월 배당금
    years:        20,        // 시뮬레이션 기간
  });

  // ── 투자 조건 (내가 낼 돈)
  const [invest, setInvest] = useState({
    initialCapital:  50000000,
    monthlyContrib:  500000,
    reinvest:        true,
    taxRate:         0.154,
    riskProfile:     'moderate',
  });

  // ── 선택 종목에서 자동 계산된 값
  const [autoStats, setAutoStats] = useState({
    dividendYield:      4.0,   // %
    dividendGrowthRate: 5.0,   // %/년
  });

  // 선택 종목 바뀔 때 yield·DGR 자동 계산
  useEffect(() => {
    if (!selected.length || !allStocks.length) return;
    const selStocks = allStocks.filter(s => selected.includes(s.ticker));
    if (!selStocks.length) return;
    const avgYield = selStocks.reduce((s, st) => s + (st.dividend_yield || 0), 0) / selStocks.length;
    const avgDGR   = selStocks.reduce((s, st) => s + (st.dividend_growth_rate || 0), 0) / selStocks.length;
    setAutoStats({
      dividendYield:      parseFloat(avgYield.toFixed(2)),
      dividendGrowthRate: parseFloat(avgDGR.toFixed(2)),
    });
  }, [selected, allStocks]);

  const g = (key, val) => setGoal(p => ({ ...p, [key]: val }));
  const iv = (key, val) => setInvest(p => ({ ...p, [key]: val }));

  const run = async () => {
    if (selected.length < 2) { setError('종목을 최소 2개 선택해주세요'); return; }
    setError('');
    setLoading(true);
    try {
      const weights = Object.fromEntries(selected.map(t => [t, 1 / selected.length]));
      const [simRes, freeRes] = await Promise.all([
        axios.post(`${API}/api/simulate`, {
          tickers: selected, weights,
          initial_capital:      invest.initialCapital,
          monthly_contribution: invest.monthlyContrib,
          years:                goal.years,
          tax_rate:             invest.taxRate,
          reinvest_dividends:   invest.reinvest,
          dividend_growth_rate: autoStats.dividendGrowthRate,
        }),
        axios.post(`${API}/api/freedom`, {
          target_monthly_income: goal.targetIncome,
          initial_capital:       invest.initialCapital,
          monthly_contribution:  invest.monthlyContrib,
          dividend_yield:        autoStats.dividendYield / 100,
          dividend_growth_rate:  autoStats.dividendGrowthRate,
          annual_return:         autoStats.dividendYield / 100 + 0.04,
          tax_rate:              invest.taxRate,
        }),
      ]);
      const simWithEvents  = applyLifeEvents(simRes.data, lifeEvents, { ...invest, ...goal, dividendYield: autoStats.dividendYield / 100 });
      const freeWithEvents = applyLifeEventsToFreedom(freeRes.data, lifeEvents, invest);
      setResult(simWithEvents);
      setFreedomResult(freeWithEvents);
    } catch {
      const base = mockSim({ ...invest, ...goal, dividendYield: autoStats.dividendYield / 100, dividendGrowthRate: autoStats.dividendGrowthRate });
      const free = mockFreedom({ ...invest, ...goal, dividendYield: autoStats.dividendYield / 100, dividendGrowthRate: autoStats.dividendGrowthRate });
      setResult(applyLifeEvents(base, lifeEvents, invest));
      setFreedomResult(applyLifeEventsToFreedom(free, lifeEvents, invest));
    } finally {
      setLoading(false);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  };

  return (
    <div className="grid-bg" style={{ minHeight: '100vh', position: 'relative' }}>
      <MatrixBg />

      {/* ── 헤더 ── */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(6,12,6,0.96)', borderBottom: '1px solid var(--border)',
        padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: '56px', backdropFilter: 'blur(8px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
          <span className="t-green glow-green" style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '2px' }}>DIVIDEND</span>
          <span className="t-cyan  glow-cyan"  style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '2px' }}>FREEDOM</span>
          <span className="t-dim" style={{ fontSize: '10px', letterSpacing: '3px' }}>// 배당 시뮬레이터</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <span className="t-dim" style={{ fontSize: '11px' }}>
            선택 <span className="t-green" style={{ fontWeight: 700 }}>{selected.length}</span> 종목
          </span>
          <button className="btn btn-gold btn-sm" onClick={run} disabled={loading || selected.length < 2}>
            {loading ? <span>계산 중<span className="blink">...</span></span> : '▶ 시뮬레이션'}
          </button>
        </div>
      </header>

      <main style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 24px 80px' }}>

        {error && (
          <div style={{ padding: '12px 16px', marginBottom: '24px', background: 'rgba(255,0,85,0.07)', border: '1px solid rgba(255,0,85,0.25)', color: 'var(--red)', fontSize: '12px' }}>
            ⚠ {error}
          </div>
        )}

        {/* 00 입문 가이드 */}
        <Section num="00" title="배당주 입문 가이드" sub="처음이라면 여기서 시작하세요">
          <BeginnerGuide />
        </Section>

        {/* 01 종목 선택 */}
        <Section num="01" title="종목 선택" sub={`최대 10개 · 현재 ${selected.length}개 선택됨`}>
          <StockSelector
            selected={selected}
            onChange={setSelected}
            onStocksData={setAllStocks}
          />
          {selected.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '20px', paddingTop: '20px', borderTop: '1px solid var(--border)' }}>
              {selected.map(t => (
                <span key={t} onClick={() => setSelected(selected.filter(s => s !== t))}
                  style={{ padding: '5px 12px', fontSize: '11px', border: '1px solid var(--border-bright)', color: 'var(--green)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {t} <span style={{ color: 'var(--red)', fontSize: '10px' }}>✕</span>
                </span>
              ))}
            </motion.div>
          )}

          {/* 자동 계산된 포트폴리오 수치 */}
          {selected.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ display: 'flex', gap: '24px', marginTop: '16px', padding: '14px 18px', background: 'rgba(0,255,65,0.04)', border: '1px solid rgba(0,255,65,0.15)', flexWrap: 'wrap' }}>
              <div>
                <div className="t-label" style={{ marginBottom: '4px' }}>포트폴리오 평균 배당수익률</div>
                <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--gold)' }}>{autoStats.dividendYield.toFixed(2)}%</div>
                <div style={{ fontSize: '10px', color: 'var(--dim)', marginTop: '2px' }}>선택 종목 단순 평균 · 자동 계산</div>
              </div>
              <div style={{ width: '1px', background: 'var(--border)', margin: '0 8px' }} />
              <div>
                <div className="t-label" style={{ marginBottom: '4px' }}>평균 배당 성장률 (DGR)</div>
                <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--green)' }}>+{autoStats.dividendGrowthRate.toFixed(1)}%<span style={{ fontSize: '12px', color: 'var(--muted)', fontWeight: 400 }}>/년</span></div>
                <div style={{ fontSize: '10px', color: 'var(--dim)', marginTop: '2px' }}>5년 CAGR 기반 · 자동 계산</div>
              </div>
              <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                <span style={{ fontSize: '10px', color: 'var(--muted)' }}>종목 변경 시 자동으로 업데이트됩니다</span>
              </div>
            </motion.div>
          )}
        </Section>

        {/* 02 목표 설정 (받고 싶은 돈) */}
        <Section num="02" title="목표 설정" sub="배당금으로 얼마를 받고 싶으세요?">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
            <FieldGroup label="🎯 목표 월 배당금 (세후)" hint="은퇴 후 매달 받고 싶은 배당금">
              <ChipInput value={goal.targetIncome/10000} onChange={v => g('targetIncome', v*10000)} options={[100,200,300,500,1000]} unit="만원" color="var(--gold)" />
              <div style={{ marginTop: '8px', fontSize: '11px', color: 'var(--muted)' }}>
                → 필요 투자금(역산): 약 <span style={{ color: 'var(--gold)', fontWeight: 700 }}>
                  {((goal.targetIncome * 12) / Math.max(autoStats.dividendYield / 100 * (1 - invest.taxRate), 0.001) / 100000000).toFixed(1)}억원
                </span>
              </div>
            </FieldGroup>
            <FieldGroup label="📅 시뮬레이션 기간" hint="몇 년 후까지 볼까요?">
              <ChipInput value={goal.years} onChange={v => g('years', v)} options={[10,15,20,25,30]} unit="년" color="var(--cyan)" />
            </FieldGroup>
          </div>
        </Section>

        {/* 03 투자 조건 (내가 낼 돈) */}
        <Section num="03" title="투자 조건" sub="현재 자산과 매달 얼마씩 투자할 수 있나요?">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <FieldGroup label="💰 현재 투자 가능 자산" hint="지금 바로 투자할 수 있는 금액">
                <ChipInput value={invest.initialCapital/10000} onChange={v => iv('initialCapital', v*10000)} options={[1000,3000,5000,10000,30000]} unit="만원" color="var(--green)" />
              </FieldGroup>
              <FieldGroup label="📆 월 적립금" hint="매달 추가로 투자할 금액">
                <ChipInput value={invest.monthlyContrib/10000} onChange={v => iv('monthlyContrib', v*10000)} options={[10,30,50,100,200]} unit="만원" color="var(--green)" />
              </FieldGroup>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <FieldGroup label="💸 배당금 처리" hint="받은 배당금을 어떻게 할까요?">
                <div style={{ display: 'flex', gap: '8px' }}>
                  <ToggleBtn active={invest.reinvest === true}  onClick={() => iv('reinvest', true)}  color="var(--green)">재투자 (복리)</ToggleBtn>
                  <ToggleBtn active={invest.reinvest === false} onClick={() => iv('reinvest', false)} color="var(--cyan)">현금 수령</ToggleBtn>
                </div>
                <div style={{ fontSize: '10px', color: 'var(--dim)', marginTop: '6px' }}>
                  {invest.reinvest ? '배당금을 다시 투자 → 복리 효과 극대화' : '배당금을 현금으로 받음 → 즉각 소득'}
                </div>
              </FieldGroup>
              <FieldGroup label="🏛 세금" hint="해외 배당소득세 15.4%">
                <div style={{ display: 'flex', gap: '8px' }}>
                  <ToggleBtn active={invest.taxRate === 0.154} onClick={() => iv('taxRate', 0.154)} color="var(--orange)">15.4% 과세</ToggleBtn>
                  <ToggleBtn active={invest.taxRate === 0}     onClick={() => iv('taxRate', 0)}     color="var(--muted)">비과세 ISA</ToggleBtn>
                </div>
              </FieldGroup>
              <FieldGroup label="📊 투자 성향" hint="포트폴리오 최적화 방식">
                <div style={{ display: 'flex', gap: '8px' }}>
                  <ToggleBtn active={invest.riskProfile==='conservative'} onClick={() => iv('riskProfile','conservative')} color="var(--cyan)">보수형</ToggleBtn>
                  <ToggleBtn active={invest.riskProfile==='moderate'}     onClick={() => iv('riskProfile','moderate')}     color="var(--green)">중립형</ToggleBtn>
                  <ToggleBtn active={invest.riskProfile==='aggressive'}   onClick={() => iv('riskProfile','aggressive')}   color="var(--gold)">공격형</ToggleBtn>
                </div>
              </FieldGroup>
            </div>
          </div>
        </Section>

        {/* 04 인생 이벤트 */}
        <Section num="04" title="인생 이벤트" sub="결혼·집 구매 등 목돈이 필요한 시점을 반영하세요">
          <LifeEvents events={lifeEvents} onChange={setLifeEvents} maxYears={goal.years} />
        </Section>

        {/* 시뮬레이션 버튼 */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', marginBottom: '56px' }}>
          <button className="btn btn-gold btn-lg" onClick={run} disabled={loading || selected.length < 2}>
            {loading
              ? <span>계산 중<span className="blink">...</span></span>
              : `▶  시뮬레이션 시작${lifeEvents.length > 0 ? ` · 이벤트 ${lifeEvents.length}개 반영` : ''}`}
          </button>
          {selected.length < 2 && (
            <div style={{ fontSize: '11px', color: 'var(--muted)' }}>종목을 2개 이상 선택해야 시작할 수 있어요</div>
          )}
        </div>

        {/* 결과 섹션 */}
        <AnimatePresence>
          {(result || freedomResult) && (
            <motion.div ref={resultRef} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Section num="05" title="경제적 자유 D-Day" sub="목표 달성 예상 시점">
                <FreedomDashboard
                  freedomData={freedomResult}
                  simData={result?.simulation}
                  params={{ ...invest, ...goal, dividendYield: autoStats.dividendYield / 100 }}
                />
              </Section>
              <Section num="06" title="성장 시뮬레이션" sub="자산과 배당금의 복리 성장">
                <SimulationChart
                  simData={result?.simulation}
                  portfolioStats={result?.portfolio_stats}
                  targetIncome={goal.targetIncome}
                  initialCapital={invest.initialCapital}
                  lifeEvents={lifeEvents}
                />
              </Section>
              <Section num="07" title="배당 캘린더" sub="월별 배당 수령 시기">
                <DividendCalendar selectedTickers={selected} stocksData={result?.stocks || allStocks} />
              </Section>

              <Section num="08" title="AI 포트폴리오 분석" sub="Claude AI가 내 상황에 맞춰 분석해드립니다">
                <AiAnalysis
                  tickers={selected}
                  autoStats={autoStats}
                  invest={invest}
                  goal={goal}
                  freedomResult={freedomResult}
                  simResult={result}
                  lifeEvents={lifeEvents}
                />
              </Section>
            </motion.div>
          )}
        </AnimatePresence>

      </main>

      <footer style={{ textAlign: 'center', padding: '24px', fontSize: '10px', color: 'var(--dim)', borderTop: '1px solid var(--border)' }}>
        본 서비스는 교육 목적이며 실제 투자 권유가 아닙니다. 과거 수익률이 미래 수익을 보장하지 않습니다.
      </footer>
    </div>
  );
}

/* ── 공통 컴포넌트 ── */

function Section({ num, title, sub, children }) {
  return (
    <section style={{ marginBottom: '56px' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '16px' }}>
        <span style={{ fontSize: '11px', color: 'var(--dim)', letterSpacing: '2px' }}>{num}</span>
        <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--green)', letterSpacing: '1px', margin: 0 }}>{title}</h2>
        <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{sub}</span>
      </div>
      <div className="card" style={{ padding: '24px' }}>{children}</div>
    </section>
  );
}

function FieldGroup({ label, hint, children }) {
  return (
    <div>
      <div style={{ marginBottom: '8px' }}>
        <span className="t-label">{label}</span>
        {hint && <span style={{ fontSize: '10px', color: 'var(--dim)', marginLeft: '8px' }}>{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function ChipInput({ value, onChange, options, unit, color = 'var(--green)' }) {
  return (
    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
      {options.map(opt => (
        <button key={opt} onClick={() => onChange(opt)}
          style={{
            padding: '5px 12px', fontSize: '11px', cursor: 'pointer',
            background: value === opt ? `${color}15` : 'transparent',
            border: `1px solid ${value === opt ? color : 'var(--border)'}`,
            color: value === opt ? color : 'var(--muted)',
            fontFamily: 'JetBrains Mono,monospace', transition: 'all 0.15s',
          }}>
          {opt}{unit}
        </button>
      ))}
      <input type="number" className="input" value={value}
        onChange={e => onChange(parseFloat(e.target.value) || 0)}
        style={{ width: '80px', fontSize: '11px', padding: '5px 8px' }} />
    </div>
  );
}

function ToggleBtn({ active, onClick, color, children }) {
  return (
    <button className="btn btn-sm" onClick={onClick}
      style={{ borderColor: active ? color : 'var(--border)', color: active ? color : 'var(--muted)', background: active ? `${color}10` : 'transparent' }}>
      {children}
    </button>
  );
}

/* ── 라이프 이벤트 반영 ── */

function applyLifeEvents(simData, lifeEvents, params) {
  if (!lifeEvents.length || !simData?.simulation) return simData;
  const sim = simData.simulation.map(d => ({ ...d }));
  lifeEvents.forEach(event => {
    const idx = sim.findIndex(d => d.year === event.year);
    if (idx < 0) return;
    if (event.type === 'withdraw') {
      const w = event.amount * 10000;
      for (let i = idx; i < sim.length; i++) {
        sim[i].portfolio_value  = Math.max(0, sim[i].portfolio_value - w);
        sim[i].monthly_dividend = Math.round(sim[i].portfolio_value * (sim[i].dividend_yield / 100) * (1 - (params.taxRate || 0.154)) / 12);
        sim[i].annual_dividend  = sim[i].monthly_dividend * 12;
      }
    }
    if (event.type === 'pause') {
      const lost = (params.monthlyContrib || 0) * event.pauseMonths;
      for (let i = idx; i < sim.length; i++) {
        sim[i].portfolio_value  = Math.max(0, sim[i].portfolio_value - lost * (1 + 0.04 * (i - idx)));
        sim[i].monthly_dividend = Math.round(sim[i].portfolio_value * (sim[i].dividend_yield / 100) * (1 - (params.taxRate || 0.154)) / 12);
        sim[i].annual_dividend  = sim[i].monthly_dividend * 12;
      }
    }
  });
  return { ...simData, simulation: sim };
}

function applyLifeEventsToFreedom(fd, lifeEvents, invest) {
  if (!lifeEvents.length || !fd) return fd;
  const totalWithdraw    = lifeEvents.filter(e => e.type === 'withdraw').reduce((s, e) => s + e.amount * 10000, 0);
  const totalPauseMonths = lifeEvents.filter(e => e.type === 'pause').reduce((s, e) => s + e.pauseMonths, 0);
  const delayMonths = Math.ceil(totalPauseMonths + totalWithdraw / Math.max(invest.monthlyContrib, 1));
  const totalMonths = (fd.total_months || 0) + delayMonths;
  return { ...fd, years: Math.floor(totalMonths / 12), months: totalMonths % 12, total_months: totalMonths, portfolio_value_at_freedom: Math.max(0, (fd.portfolio_value_at_freedom || 0) - totalWithdraw), life_event_delay_months: delayMonths };
}

/* ── 폴백 시뮬레이션 ── */

function mockSim({ initialCapital, monthlyContrib, years, dividendYield, dividendGrowthRate, taxRate, reinvest }) {
  const sim = [];
  let val = initialCapital, yld = dividendYield;
  for (let y = 1; y <= years; y++) {
    val += monthlyContrib * 12;
    val *= 1.05;
    if (reinvest) val += val * yld * (1 - taxRate);
    yld = Math.min(yld * (1 + dividendGrowthRate / 100), 0.12);
    sim.push({ year: y, portfolio_value: Math.round(val), monthly_dividend: Math.round(val * yld * (1 - taxRate) / 12), annual_dividend: Math.round(val * yld * (1 - taxRate)), dividend_yield: parseFloat((yld * 100).toFixed(2)) });
  }
  return { simulation: sim, portfolio_stats: { weighted_yield: dividendYield * 100, weighted_dgr: dividendGrowthRate, annual_return: 8 }, stocks: [] };
}

function mockFreedom({ targetIncome, initialCapital, monthlyContrib, dividendYield, dividendGrowthRate, taxRate }) {
  let val = initialCapital, yld = dividendYield;
  for (let m = 1; m <= 480; m++) {
    val += monthlyContrib;
    val *= (1 + 0.04 / 12);
    const div = val * yld / 12 * (1 - taxRate);
    if (m % 12 === 0) yld = Math.min(yld * (1 + dividendGrowthRate / 100), 0.12);
    if (div >= targetIncome) return { achieved: true, total_months: m, years: Math.floor(m / 12), months: m % 12, portfolio_value_at_freedom: Math.round(val), monthly_dividend_at_freedom: Math.round(div), required_capital: Math.round(targetIncome * 12 / (dividendYield * (1 - taxRate))) };
  }
  return { achieved: false, total_months: 480, years: 40, months: 0, portfolio_value_at_freedom: Math.round(val), monthly_dividend_at_freedom: Math.round(val * yld / 12 * (1 - taxRate)), required_capital: Math.round(targetIncome * 12 / (dividendYield * (1 - taxRate))) };
}
