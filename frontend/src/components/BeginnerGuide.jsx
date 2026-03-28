import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const GUIDES = [
  {
    id: 'what',
    emoji: '💰',
    title: '배당주 투자란?',
    color: '#00ff41',
    content: `배당주 투자는 기업이 이익의 일부를 주주에게 현금으로 나눠주는 '배당금'을 목적으로 하는 투자입니다.

주가 상승을 기다리는 일반 투자와 달리, 보유하는 것만으로 정기적으로 현금이 들어옵니다.

예를 들어 코카콜라(KO) 주식을 1,000만원어치 보유하면, 매년 약 30만원의 배당금이 통장에 입금됩니다.`,
    keypoints: ['보유만 해도 현금 수입', '주가가 내려도 배당은 계속', '장기 보유일수록 복리 효과 극대화'],
  },
  {
    id: 'terms',
    emoji: '📖',
    title: '꼭 알아야 할 용어',
    color: '#00d4ff',
    content: null,
    terms: [
      { term: '배당수익률', desc: '투자금 대비 연간 배당금 비율. 주가 100달러에 배당 4달러 → 배당수익률 4%' },
      { term: 'DGR (배당성장률)', desc: '매년 배당금이 얼마나 늘어나는지. DGR 7%면 10년 후 배당금이 2배' },
      { term: '복리', desc: '배당금을 재투자하면 원금이 커지고, 다음 배당금도 더 커지는 눈덩이 효과' },
      { term: '배당귀족', desc: '25년 이상 배당금을 계속 올려온 기업. P&G, 코카콜라 등 미국 우량주' },
      { term: '배당왕', desc: '50년 이상 배당을 늘려온 최상위 기업. 경기불황에도 배당 유지' },
      { term: '월배당 종목', desc: '매달 배당금을 지급하는 종목 (O, MAIN 등). 월급처럼 현금흐름 확보 가능' },
    ],
  },
  {
    id: 'fire',
    emoji: '🏆',
    title: '경제적 자유란?',
    color: '#ffd700',
    content: `배당금만으로 생활비가 커버될 때 달성합니다.

월 생활비 300만원이 목표라면,
배당수익률 4% 기준으로 약 9억원의 투자금이 필요합니다.

처음엔 불가능해 보여도, 매달 꾸준히 투자하면 복리 효과로 생각보다 빨리 달성할 수 있습니다.`,
    example: {
      label: '예시',
      text: '월 50만원씩 20년 투자 + 배당 재투자 → 월 배당 150만원 이상 가능 (수익률 4%, DGR 5% 가정)',
    },
  },
  {
    id: 'risk',
    emoji: '⚠️',
    title: '주의사항',
    color: '#ff8800',
    content: `배당주 투자는 안정적이지만 리스크도 있습니다.`,
    risks: [
      { label: '배당 삭감', desc: '기업 실적 악화 시 배당금이 줄거나 없어질 수 있습니다' },
      { label: '환율 리스크', desc: '미국 주식은 달러로 거래되어 환율 변동이 수익에 영향' },
      { label: '세금', desc: '해외 배당에는 15.4% 배당소득세 원천징수 (종합소득 2천만 초과 시 추가 과세)' },
      { label: '기회비용', desc: '성장주 대비 주가 상승률이 낮을 수 있음' },
    ],
  },
  {
    id: 'strategy',
    emoji: '🎯',
    title: '초보자 추천 전략',
    color: '#88ffcc',
    content: null,
    steps: [
      { n: '1', text: 'SCHD, VYM 같은 ETF로 시작 — 분산투자 자동, 리스크 낮음' },
      { n: '2', text: '월배당(O, MAIN) 1~2개 추가 — 매달 현금흐름 확인하며 동기 유지' },
      { n: '3', text: '배당금은 반드시 재투자 — 복리 효과가 장기 수익의 80%를 만듦' },
      { n: '4', text: '폭락장에서 더 사라 — 주가 하락 = 같은 돈으로 더 많은 배당 확보' },
    ],
  },
];

export default function BeginnerGuide() {
  const [open, setOpen] = useState(null);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {GUIDES.map((g, i) => {
        const isOpen = open === g.id;
        return (
          <motion.div key={g.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="card"
            style={{ overflow: 'hidden', borderColor: isOpen ? g.color + '60' : 'var(--border)' }}>

            {/* 헤더 */}
            <button onClick={() => setOpen(isOpen ? null : g.id)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '16px 20px', background: 'transparent', border: 'none', cursor: 'pointer',
                fontFamily: 'JetBrains Mono,monospace',
              }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <span style={{ fontSize: '20px' }}>{g.emoji}</span>
                <span style={{ fontSize: '14px', fontWeight: 700, color: isOpen ? g.color : 'rgba(0,255,65,0.8)', letterSpacing: '1px' }}>
                  {g.title}
                </span>
              </div>
              <span style={{ color: isOpen ? g.color : 'var(--dim)', fontSize: '14px', transition: 'transform .2s', transform: isOpen ? 'rotate(180deg)' : 'none' }}>
                ▼
              </span>
            </button>

            {/* 컨텐츠 */}
            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  style={{ overflow: 'hidden' }}>
                  <div style={{ padding: '0 20px 20px', borderTop: `1px solid ${g.color}20` }}>

                    {/* 일반 텍스트 */}
                    {g.content && (
                      <p style={{ fontSize: '13px', color: 'rgba(0,255,65,0.7)', lineHeight: 2, marginTop: '16px', whiteSpace: 'pre-line' }}>
                        {g.content}
                      </p>
                    )}

                    {/* 핵심 포인트 */}
                    {g.keypoints && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '14px' }}>
                        {g.keypoints.map((k, i) => (
                          <span key={i} style={{ padding: '4px 12px', fontSize: '11px', border: `1px solid ${g.color}40`, color: g.color }}>
                            ✓ {k}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* 용어 사전 */}
                    {g.terms && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '16px' }}>
                        {g.terms.map((t, i) => (
                          <div key={i} style={{ display: 'flex', gap: '16px', padding: '10px 14px', background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.1)' }}>
                            <span style={{ fontSize: '12px', fontWeight: 700, color: '#00d4ff', whiteSpace: 'nowrap', minWidth: '110px' }}>{t.term}</span>
                            <span style={{ fontSize: '12px', color: 'rgba(0,255,65,0.6)', lineHeight: 1.6 }}>{t.desc}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* 예시 박스 */}
                    {g.example && (
                      <div style={{ marginTop: '16px', padding: '14px', background: 'rgba(255,215,0,0.05)', border: '1px solid rgba(255,215,0,0.2)' }}>
                        <div style={{ fontSize: '10px', color: '#ffd700', letterSpacing: '2px', marginBottom: '6px' }}>{g.example.label}</div>
                        <div style={{ fontSize: '13px', color: 'rgba(0,255,65,0.8)', lineHeight: 1.8 }}>{g.example.text}</div>
                      </div>
                    )}

                    {/* 리스크 목록 */}
                    {g.risks && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
                        {g.risks.map((r, i) => (
                          <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                            <span style={{ fontSize: '11px', fontWeight: 700, color: '#ff8800', whiteSpace: 'nowrap', minWidth: '80px' }}>⚠ {r.label}</span>
                            <span style={{ fontSize: '12px', color: 'rgba(0,255,65,0.6)', lineHeight: 1.6 }}>{r.desc}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* 단계 목록 */}
                    {g.steps && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '16px' }}>
                        {g.steps.map((s, i) => (
                          <div key={i} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                            <span style={{ width: '24px', height: '24px', border: '1px solid #88ffcc', color: '#88ffcc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', flexShrink: 0 }}>
                              {s.n}
                            </span>
                            <span style={{ fontSize: '13px', color: 'rgba(0,255,65,0.75)', lineHeight: 1.7 }}>{s.text}</span>
                          </div>
                        ))}
                      </div>
                    )}

                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
