import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const PRESETS = [
  { id: 'college',    emoji: '🎓', label: '대학 등록금',     amount: 400,   years: 1, type: 'withdraw', desc: '연간 등록금 약 400만원' },
  { id: 'grad',       emoji: '📚', label: '대학원 진학',     amount: 800,   years: 1, type: 'withdraw', desc: '국내 기준 연 800만원' },
  { id: 'car',        emoji: '🚗', label: '자동차 구매',     amount: 3000,  years: 1, type: 'withdraw', desc: '국산 중형 기준' },
  { id: 'wedding',    emoji: '💍', label: '결혼',            amount: 5000,  years: 1, type: 'withdraw', desc: '예식장·혼수·신혼여행 포함' },
  { id: 'house',      emoji: '🏠', label: '주택 구매 (전세)', amount: 30000, years: 1, type: 'withdraw', desc: '수도권 전세 보증금 일부' },
  { id: 'baby',       emoji: '👶', label: '출산·육아',       amount: 1000,  years: 1, type: 'pause',    desc: '출산 후 1년간 투자 중단' },
  { id: 'job_loss',   emoji: '😔', label: '실직·공백기',     amount: 0,     years: 1, type: 'pause',    desc: '월 적립금 중단' },
  { id: 'travel',     emoji: '✈️', label: '해외여행·어학연수', amount: 1500, years: 1, type: 'withdraw', desc: '1년 어학연수 비용' },
  { id: 'emergency',  emoji: '🏥', label: '의료비·응급상황', amount: 500,   years: 1, type: 'withdraw', desc: '예상치 못한 의료비' },
  { id: 'education',  emoji: '📖', label: '자녀 교육비',     amount: 1200,  years: 1, type: 'withdraw', desc: '연간 사교육비' },
];

export default function LifeEvents({ events, onChange, maxYears }) {
  const [showPresets, setShowPresets] = useState(false);

  const addEvent = (preset) => {
    const newEvent = {
      id: Date.now(),
      emoji: preset.emoji,
      label: preset.label,
      year: Math.min(5, maxYears),
      amount: preset.amount,
      type: preset.type,
      pauseMonths: preset.type === 'pause' ? 12 : 0,
    };
    onChange([...events, newEvent]);
    setShowPresets(false);
  };

  const updateEvent = (id, key, val) => {
    onChange(events.map(e => e.id === id ? { ...e, [key]: val } : e));
  };

  const removeEvent = (id) => onChange(events.filter(e => e.id !== id));

  return (
    <div>
      {/* 타임라인 시각화 */}
      {events.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <div className="t-label" style={{ marginBottom: '12px' }}>이벤트 타임라인</div>
          <div style={{ position: 'relative', padding: '16px 0' }}>
            {/* 축 */}
            <div style={{ height: '2px', background: 'var(--border)', width: '100%', position: 'relative' }}>
              {events.sort((a, b) => a.year - b.year).map((e, i) => {
                const pct = Math.min(((e.year - 1) / (maxYears - 1)) * 100, 100);
                return (
                  <motion.div key={e.id}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    style={{ position: 'absolute', left: `${pct}%`, transform: 'translateX(-50%)', textAlign: 'center', top: '-32px' }}>
                    <div style={{ fontSize: '18px', lineHeight: 1 }}>{e.emoji}</div>
                    <div style={{ width: '2px', height: '14px', background: e.type === 'withdraw' ? 'var(--red)' : 'var(--orange)', margin: '2px auto' }} />
                    <div style={{
                      position: 'absolute', left: '50%', transform: 'translateX(-50%)',
                      top: '36px', whiteSpace: 'nowrap', fontSize: '9px',
                      color: e.type === 'withdraw' ? 'var(--red)' : 'var(--orange)',
                    }}>
                      {e.year}년차
                    </div>
                    {/* 닷 */}
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: e.type === 'withdraw' ? 'var(--red)' : 'var(--orange)', margin: '0 auto', marginTop: '14px', boxShadow: `0 0 8px ${e.type === 'withdraw' ? 'var(--red)' : 'var(--orange)'}` }} />
                  </motion.div>
                );
              })}
            </div>
            {/* 연도 표시 */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '32px', paddingTop: '8px' }}>
              {[1, Math.floor(maxYears/4), Math.floor(maxYears/2), Math.floor(maxYears*3/4), maxYears].map(y => (
                <span key={y} style={{ fontSize: '9px', color: 'var(--dim)' }}>{y}년</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 이벤트 목록 */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
        <AnimatePresence>
          {events.map(e => (
            <motion.div key={e.id}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              style={{
                display: 'grid', gridTemplateColumns: 'auto 1fr auto auto auto auto',
                gap: '12px', alignItems: 'center',
                padding: '12px 16px',
                background: e.type === 'withdraw' ? 'rgba(255,0,85,0.05)' : 'rgba(255,136,0,0.05)',
                border: `1px solid ${e.type === 'withdraw' ? 'rgba(255,0,85,0.2)' : 'rgba(255,136,0,0.2)'}`,
              }}>

              <span style={{ fontSize: '18px' }}>{e.emoji}</span>

              <div>
                <div style={{ fontSize: '12px', color: e.type === 'withdraw' ? 'var(--red)' : 'var(--orange)', fontWeight: 700 }}>
                  {e.label}
                </div>
                <div style={{ fontSize: '10px', color: 'var(--muted)', marginTop: '2px' }}>
                  {e.type === 'withdraw' ? `₩${e.amount.toLocaleString()}만원 인출` : `${e.pauseMonths}개월 투자 중단`}
                </div>
              </div>

              {/* 발생 연도 */}
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '9px', color: 'var(--dim)', marginBottom: '4px' }}>발생 연도</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <button onClick={() => updateEvent(e.id, 'year', Math.max(1, e.year - 1))}
                    style={{ width: '20px', height: '20px', background: 'transparent', border: '1px solid var(--border)', color: 'var(--muted)', cursor: 'pointer', fontFamily: 'JetBrains Mono,monospace', fontSize: '10px' }}>-</button>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--green)', minWidth: '30px', textAlign: 'center' }}>{e.year}년</span>
                  <button onClick={() => updateEvent(e.id, 'year', Math.min(maxYears, e.year + 1))}
                    style={{ width: '20px', height: '20px', background: 'transparent', border: '1px solid var(--border)', color: 'var(--muted)', cursor: 'pointer', fontFamily: 'JetBrains Mono,monospace', fontSize: '10px' }}>+</button>
                </div>
              </div>

              {/* 금액 (인출 타입만) */}
              {e.type === 'withdraw' ? (
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '9px', color: 'var(--dim)', marginBottom: '4px' }}>금액</div>
                  <input type="number" value={e.amount}
                    onChange={ev => updateEvent(e.id, 'amount', parseFloat(ev.target.value) || 0)}
                    className="input"
                    style={{ width: '80px', fontSize: '11px', padding: '4px 8px', textAlign: 'right' }} />
                  <span style={{ fontSize: '9px', color: 'var(--dim)', marginLeft: '4px' }}>만원</span>
                </div>
              ) : (
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '9px', color: 'var(--dim)', marginBottom: '4px' }}>중단 기간</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <button onClick={() => updateEvent(e.id, 'pauseMonths', Math.max(1, e.pauseMonths - 1))}
                      style={{ width: '20px', height: '20px', background: 'transparent', border: '1px solid var(--border)', color: 'var(--muted)', cursor: 'pointer', fontFamily: 'JetBrains Mono,monospace', fontSize: '10px' }}>-</button>
                    <span style={{ fontSize: '12px', color: 'var(--orange)', minWidth: '40px', textAlign: 'center' }}>{e.pauseMonths}개월</span>
                    <button onClick={() => updateEvent(e.id, 'pauseMonths', Math.min(60, e.pauseMonths + 1))}
                      style={{ width: '20px', height: '20px', background: 'transparent', border: '1px solid var(--border)', color: 'var(--muted)', cursor: 'pointer', fontFamily: 'JetBrains Mono,monospace', fontSize: '10px' }}>+</button>
                  </div>
                </div>
              )}

              {/* 영향 미리보기 */}
              <div style={{ textAlign: 'center', minWidth: '80px' }}>
                <div style={{ fontSize: '9px', color: 'var(--dim)', marginBottom: '4px' }}>포트폴리오 영향</div>
                <div style={{ fontSize: '11px', color: e.type === 'withdraw' ? 'var(--red)' : 'var(--orange)', fontWeight: 700 }}>
                  {e.type === 'withdraw' ? `-${e.amount.toLocaleString()}만` : `적립 중단`}
                </div>
              </div>

              <button onClick={() => removeEvent(e.id)}
                style={{ background: 'transparent', border: 'none', color: 'rgba(255,0,85,0.4)', cursor: 'pointer', fontSize: '14px', padding: '4px' }}
                title="삭제">
                ✕
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* 추가 버튼 */}
      <button className="btn btn-sm"
        onClick={() => setShowPresets(!showPresets)}
        style={{ borderColor: 'var(--orange)', color: 'var(--orange)', marginBottom: '12px' }}>
        + 이벤트 추가
      </button>

      {/* 프리셋 목록 */}
      <AnimatePresence>
        {showPresets && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px,1fr))', gap: '8px', marginTop: '8px' }}>
            {PRESETS.map(preset => (
              <button key={preset.id} onClick={() => addEvent(preset)}
                style={{
                  padding: '10px 12px', textAlign: 'left',
                  background: 'transparent', cursor: 'pointer',
                  border: `1px solid ${preset.type === 'withdraw' ? 'rgba(255,0,85,0.2)' : 'rgba(255,136,0,0.2)'}`,
                  fontFamily: 'JetBrains Mono,monospace', transition: 'all .15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = preset.type === 'withdraw' ? 'rgba(255,0,85,0.06)' : 'rgba(255,136,0,0.06)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '16px' }}>{preset.emoji}</span>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: preset.type === 'withdraw' ? 'var(--red)' : 'var(--orange)' }}>
                    {preset.label}
                  </span>
                </div>
                <div style={{ fontSize: '9px', color: 'var(--muted)' }}>{preset.desc}</div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 요약 */}
      {events.length > 0 && (
        <div style={{ marginTop: '16px', padding: '14px 16px', background: 'rgba(255,136,0,0.04)', border: '1px solid rgba(255,136,0,0.15)', display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '10px', color: 'var(--dim)', marginBottom: '4px' }}>총 인출 예정</div>
            <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--red)' }}>
              -{events.filter(e => e.type === 'withdraw').reduce((s, e) => s + e.amount, 0).toLocaleString()}만원
            </div>
          </div>
          <div>
            <div style={{ fontSize: '10px', color: 'var(--dim)', marginBottom: '4px' }}>총 투자 중단 기간</div>
            <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--orange)' }}>
              {events.filter(e => e.type === 'pause').reduce((s, e) => s + e.pauseMonths, 0)}개월
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'rgba(255,136,0,0.6)' }}>
              ⚠ 시뮬레이션에 자동 반영됩니다
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
