import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';

const API = 'http://localhost:8000';

const CAT_COLOR = {
  '배당왕':      '#ffd700',
  '배당귀족':    '#00ff41',
  '월배당':      '#00d4ff',
  '고배당':      '#ff8800',
  '배당성장':    '#88ffcc',
  '배당ETF':     '#cc88ff',
  '배당성장ETF': '#ff88cc',
};

const CATS = ['전체', '배당왕', '배당귀족', '월배당', '고배당', '배당성장', '배당ETF'];

export default function StockSelector({ selected, onChange, onStocksData }) {
  const [stocks, setStocks]   = useState(MOCK_STOCKS);
  const [loading, setLoading] = useState(true);
  const [cat, setCat]         = useState('전체');
  const [sort, setSort]       = useState('dividend_yield');

  useEffect(() => {
    axios.get(`${API}/api/stocks`)
      .then(r => { if (r.data.stocks?.length) { setStocks(r.data.stocks); onStocksData?.(r.data.stocks); } })
      .catch(() => { onStocksData?.(MOCK_STOCKS); })
      .finally(() => setLoading(false));
  }, []);

  // 초기 마운트 시 mock 데이터 전달
  useEffect(() => { onStocksData?.(MOCK_STOCKS); }, []);

  const list = stocks
    .filter(s => cat === '전체' || s.category === cat)
    .sort((a, b) => b[sort] - a[sort]);

  const toggle = (t) => {
    if (selected.includes(t)) onChange(selected.filter(s => s !== t));
    else if (selected.length < 10) onChange([...selected, t]);
  };

  return (
    <div>
      {/* 필터 + 정렬 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {CATS.map(c => (
            <button key={c} onClick={() => setCat(c)}
              style={{
                padding: '4px 12px', fontSize: '10px', letterSpacing: '1px', cursor: 'pointer',
                background: cat === c ? 'rgba(0,255,65,0.1)' : 'transparent',
                border: `1px solid ${cat === c ? 'var(--green)' : 'var(--border)'}`,
                color: cat === c ? 'var(--green)' : 'var(--muted)',
                fontFamily: 'JetBrains Mono,monospace', transition: 'all .15s',
              }}>
              {c}
            </button>
          ))}
        </div>
        <select value={sort} onChange={e => setSort(e.target.value)}
          style={{ padding: '4px 10px', fontSize: '10px', background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--muted)', fontFamily: 'JetBrains Mono,monospace', cursor: 'pointer' }}>
          <option value="dividend_yield">배당수익률순</option>
          <option value="dividend_growth_rate">배당성장률순</option>
        </select>
      </div>

      {/* 카운터 */}
      <div style={{ fontSize: '10px', color: 'var(--muted)', letterSpacing: '2px', marginBottom: '14px' }}>
        {selected.length}/10 선택
        {selected.length >= 10 && <span style={{ color: 'var(--orange)', marginLeft: '8px' }}>최대 도달</span>}
      </div>

      {/* 종목 그리드 */}
      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)', fontSize: '12px' }}>
          데이터 로딩 중<span className="blink">...</span>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px,1fr))', gap: '8px' }}>
          {list.map((s, i) => {
            const sel = selected.includes(s.ticker);
            const cc  = CAT_COLOR[s.category] || 'var(--green)';
            const dim = !sel && selected.length >= 10;
            return (
              <motion.div key={s.ticker}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.015 }}
                onClick={() => !dim && toggle(s.ticker)}
                className={`card card-hover ${sel ? 'card-active' : ''}`}
                style={{ padding: '14px', cursor: dim ? 'not-allowed' : 'pointer', opacity: dim ? 0.35 : 1 }}>

                {/* 티커 + 체크 */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '15px', fontWeight: 700, color: sel ? 'var(--green)' : 'var(--cyan)' }}>
                    {s.ticker}
                  </span>
                  {sel && <span style={{ color: 'var(--green)', fontSize: '12px' }}>✓</span>}
                </div>

                {/* 종목명 */}
                <div style={{ fontSize: '10px', color: 'var(--muted)', marginBottom: '10px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {s.name}
                </div>

                {/* 카테고리 뱃지 */}
                <div style={{ fontSize: '9px', letterSpacing: '1px', color: cc, border: `1px solid ${cc}30`, padding: '1px 6px', display: 'inline-block', marginBottom: '10px' }}>
                  {s.category}
                </div>

                {/* 수치 */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                  <div>
                    <div style={{ fontSize: '9px', color: 'var(--dim)', marginBottom: '2px' }}>배당수익률</div>
                    <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--gold)' }}>
                      {s.dividend_yield?.toFixed(1)}%
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '9px', color: 'var(--dim)', marginBottom: '2px' }}>DGR</div>
                    <div style={{ fontSize: '12px', color: s.dividend_growth_rate > 0 ? 'var(--green)' : 'var(--red)' }}>
                      {s.dividend_growth_rate > 0 ? '+' : ''}{s.dividend_growth_rate?.toFixed(1)}%
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: '9px', color: 'var(--dim)', marginTop: '6px' }}>${s.price?.toFixed(2)}</div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const MOCK_STOCKS = [
  { ticker:'SCHD', name:'SCHD ETF', category:'배당ETF', price:28.5, dividend_yield:3.8, dividend_growth_rate:10.2, dividend_months:[3,6,9,12] },
  { ticker:'VYM',  name:'Vanguard HY', category:'배당ETF', price:125.3, dividend_yield:2.9, dividend_growth_rate:7.1, dividend_months:[3,6,9,12] },
  { ticker:'O',    name:'리얼티인컴', category:'월배당', price:53.2, dividend_yield:5.8, dividend_growth_rate:3.5, dividend_months:[1,2,3,4,5,6,7,8,9,10,11,12] },
  { ticker:'KO',   name:'코카콜라', category:'배당왕', price:62.1, dividend_yield:3.1, dividend_growth_rate:4.8, dividend_months:[3,6,9,12] },
  { ticker:'PG',   name:'P&G', category:'배당왕', price:168.4, dividend_yield:2.4, dividend_growth_rate:6.2, dividend_months:[2,5,8,11] },
  { ticker:'JNJ',  name:'존슨앤존슨', category:'배당왕', price:152.3, dividend_yield:3.2, dividend_growth_rate:5.5, dividend_months:[3,6,9,12] },
  { ticker:'XOM',  name:'엑슨모빌', category:'배당귀족', price:114.2, dividend_yield:3.5, dividend_growth_rate:3.1, dividend_months:[3,6,9,12] },
  { ticker:'CVX',  name:'쉐브론', category:'배당귀족', price:155.1, dividend_yield:4.1, dividend_growth_rate:5.2, dividend_months:[3,6,9,12] },
  { ticker:'T',    name:'AT&T', category:'고배당', price:22.1, dividend_yield:6.8, dividend_growth_rate:1.2, dividend_months:[2,5,8,11] },
  { ticker:'VZ',   name:'버라이즌', category:'고배당', price:41.5, dividend_yield:6.5, dividend_growth_rate:2.1, dividend_months:[2,5,8,11] },
  { ticker:'MAIN', name:'메인스트리트', category:'월배당', price:48.5, dividend_yield:6.2, dividend_growth_rate:4.3, dividend_months:[1,2,3,4,5,6,7,8,9,10,11,12] },
  { ticker:'STAG', name:'스태그인더스트리얼', category:'월배당', price:38.2, dividend_yield:4.1, dividend_growth_rate:2.5, dividend_months:[1,2,3,4,5,6,7,8,9,10,11,12] },
  { ticker:'MSFT', name:'마이크로소프트', category:'배당성장', price:415.2, dividend_yield:0.7, dividend_growth_rate:10.8, dividend_months:[3,6,9,12] },
  { ticker:'AAPL', name:'애플', category:'배당성장', price:213.5, dividend_yield:0.5, dividend_growth_rate:5.5, dividend_months:[2,5,8,11] },
  { ticker:'HDV',  name:'iShares HY', category:'배당ETF', price:114.3, dividend_yield:3.9, dividend_growth_rate:4.2, dividend_months:[3,6,9,12] },
  { ticker:'DGRO', name:'배당성장ETF', category:'배당성장ETF', price:58.1, dividend_yield:2.3, dividend_growth_rate:8.9, dividend_months:[3,6,9,12] },
  { ticker:'JPM',  name:'JP모건', category:'배당성장', price:198.4, dividend_yield:2.2, dividend_growth_rate:11.3, dividend_months:[1,4,7,10] },
  { ticker:'MMM',  name:'3M', category:'배당귀족', price:135.2, dividend_yield:5.8, dividend_growth_rate:1.1, dividend_months:[3,6,9,12] },
  { ticker:'PEP',  name:'펩시코', category:'배당귀족', price:178.3, dividend_yield:3.1, dividend_growth_rate:7.1, dividend_months:[1,3,6,9] },
  { ticker:'D',    name:'도미니언에너지', category:'고배당', price:51.2, dividend_yield:4.7, dividend_growth_rate:2.0, dividend_months:[3,6,9,12] },
];
