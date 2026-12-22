import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { LayoutDashboard, ListChecks, NotebookPen, Library, Info, Settings, LogOut, PanelLeftClose, PanelLeftOpen, ArrowUp, ArrowDown } from 'lucide-react';
import { api, act } from './api';
import Dashboard from './pages/Dashboard';
import Questions from './pages/Questions';
import Notes from './pages/Notes';
import Resources from './pages/Resources';
import About from './pages/About';
import Admin from './pages/Admin';
import { Header, Footer } from './components/Layout';
import me from './about.json';
import './styles.css';
const PAGES = { dashboard: [Dashboard, LayoutDashboard], questions: [Questions, ListChecks], notes: [Notes, NotebookPen], resources: [Resources, Library], about: [About, Info], admin: [Admin, Settings] };
if (location.hash.length > 1) history.replaceState(null, '', '/' + location.hash.slice(1));
const current = () => PAGES[location.pathname.slice(1)] ? location.pathname.slice(1) : 'dashboard';
function App() {
  const [auth, setAuth] = useState(), [page, setPage] = useState(current), [login, setLogin] = useState({ email: '', password: '' });
  const [mini, setMini] = useState(localStorage.mini === '1');
  const [theme, setTheme] = useState(localStorage.theme || 'system'), [note, setNote] = useState();
  useEffect(() => { localStorage.theme = theme; document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => {
    let timer;
    addEventListener('popstate', () => setPage(current()));
    addEventListener('logout', () => setAuth(false));
    addEventListener('toast', e => { clearTimeout(timer); setNote(e.detail); timer = setTimeout(() => setNote(), 3500); });
    api('/profile').then(() => setAuth(true)).catch(() => setAuth(false));
  }, []);
  const go = (e, k) => {
    if (e.ctrlKey || e.metaKey) return;
    e.preventDefault(); history.pushState(null, '', '/' + k);
    const show = () => { flushSync(() => setPage(k)); scrollTo(0, 0); };
    document.startViewTransition ? document.startViewTransition(show) : show();
  };
  const message = note && <div className={'toast' + (note.bad ? ' bad' : '')} role="status">{note.message}</div>;
  if (auth === undefined) return null;
  if (!auth) return <>{message}<form className="card login" onSubmit={e => { e.preventDefault(); act(api('/login', 'POST', login)).then(() => setAuth(true)); }}><h1>DSA HQ</h1><p>Welcome back, {me.greetingName}!</p>{['email', 'password'].map(k => <input key={k} type={k} placeholder={k} required value={login[k]} onChange={e => setLogin({ ...login, [k]: e.target.value })} />)}<button className="primary">Log in</button></form></>;
  const Page = PAGES[page][0];
  const logout = () => api('/logout', 'POST').then(() => setAuth(false));
  const link = (k, extra = '') => { const I = PAGES[k][1]; return <a key={k} href={'/' + k} title={k} onClick={e => go(e, k)} className={extra + (page === k ? ' active' : '')}><I size={18} /><span>{k}</span></a>; };
  const toggle = () => { localStorage.mini = mini ? '' : '1'; setMini(!mini); };
  return <div className={'shell' + (mini ? ' mini' : '')}>{message}
    <nav><h1><span>DSA HQ</span><button className="collapse" onClick={toggle} aria-label={mini ? 'Expand sidebar' : 'Collapse sidebar'}>{mini ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}</button></h1>
      {Object.keys(PAGES).filter(k => k !== 'about').map(k => link(k))}
      {link('about', 'sub')}<button className="sub" title="Log out" onClick={logout}><LogOut size={18} /><span>Log out</span></button></nav>
    <div className="column"><Header theme={theme} setTheme={setTheme} /><main><Page go={go} logout={logout} /></main><Footer /></div>
    <div className="fabs"><button onClick={() => scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Go to top"><ArrowUp size={18} /></button><button onClick={() => scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })} aria-label="Go to bottom"><ArrowDown size={18} /></button></div></div>;
}
createRoot(document.getElementById('root')).render(<App />);
