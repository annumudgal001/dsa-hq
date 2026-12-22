import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Building2 } from 'lucide-react';
const DOMAINS = { 'goldman-sachs': 'goldmansachs.com', 'walmart-labs': 'walmart.com', 'de-shaw': 'deshaw.com', 'morgan-stanley': 'morganstanley.com' };
const Logo = ({ name }) => {
  const [bad, setBad] = useState(false);
  return bad ? <span className="badge">{name[0]}</span> : <img className="badge" alt="" loading="lazy" onError={() => setBad(true)} src={`https://www.google.com/s2/favicons?sz=64&domain=${DOMAINS[name] || name.replace(/[^a-z0-9]/g, '') + '.com'}`} />;
};
export default function Companies({ list }) {
  const [at, setAt] = useState(null), timer = useRef();
  const show = e => {
    clearTimeout(timer.current);
    const b = e.currentTarget.getBoundingClientRect(), up = b.bottom > innerHeight / 2;
    setAt({ left: Math.max(8, Math.min(b.left, innerWidth - 248)), [up ? 'bottom' : 'top']: up ? innerHeight - b.top + 4 : b.bottom + 4, maxHeight: (up ? b.top : innerHeight - b.bottom) - 12 });
  };
  const hide = () => { timer.current = setTimeout(() => setAt(null), 150); };
  useEffect(() => { if (!at) return; const close = () => setAt(null); addEventListener('scroll', close); return () => removeEventListener('scroll', close); }, [at]);
  if (!list?.length) return null;
  return <>
    <button className="pill" onMouseEnter={show} onMouseLeave={hide} onClick={show} onBlur={hide}><Building2 size={14} /> {list.length}</button>
    {at && createPortal(<div className="panel" style={at} onMouseEnter={() => clearTimeout(timer.current)} onMouseLeave={hide}>{list.map(c => <span key={c.name}><Logo name={c.name} />{c.name.replace(/-/g, ' ')}<small>{c.frequency}%</small></span>)}</div>, document.body)}
  </>;
}
