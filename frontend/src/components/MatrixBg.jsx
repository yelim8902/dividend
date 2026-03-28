import { useEffect, useRef } from 'react';

export default function MatrixBg() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const chars = '01アイウエ$#%&배당주복리자유';
    const cols = Math.floor(window.innerWidth / 28);
    const spans = [];
    for (let i = 0; i < cols; i++) {
      const s = document.createElement('div');
      s.className = 'matrix-char';
      s.style.left = `${i * 28}px`;
      s.style.animationDuration = `${Math.random() * 12 + 8}s`;
      s.style.animationDelay = `${Math.random() * 12}s`;
      s.style.opacity = `${Math.random() * 0.12 + 0.03}`;
      s.innerText = Array.from({ length: 25 }, () => chars[Math.floor(Math.random() * chars.length)]).join('\n');
      el.appendChild(s);
      spans.push(s);
    }
    return () => spans.forEach(s => s.remove());
  }, []);
  return <div ref={ref} style={{ position:'fixed', inset:0, overflow:'hidden', pointerEvents:'none', zIndex:0 }} />;
}
