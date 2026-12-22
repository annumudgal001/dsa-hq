import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { api, act } from './api';
import Dashboard from './pages/Dashboard';
import Questions from './pages/Questions';
import Notes from './pages/Notes';
import Admin from './pages/Admin';
import Footer from './components/Footer';
import me from './profile.json';
import { LayoutDashboard, ListChecks, NotebookPen, Settings, SunMoon, LogOut } from 'lucide-react';
import './styles.css';
const ICONS = { dashboard: LayoutDashboard, questions: ListChecks, notes: NotebookPen, admin: Settings };
const PAGES = { dashboard: Dashboard, questions: Questions, notes: Notes, admin: Admin };
function App() {
  const [auth, setAuth] = useState(), [page, setPage] = useState(location.hash.slice(1)), [login, setLogin] = useState({ email: '', password: '' });
  const [theme, setTheme] = useState(localStorage.theme || 'dark');
  useEffect(() => { document.documentElement.dataset.theme = localStorage.theme = theme; }, [theme]);
  useEffect(() => {
    addEventListener('hashchange', () => setPage(location.hash.slice(1)));
    addEventListener('logout', () => setAuth(false));
    api('/profile').then(() => setAuth(true)).catch(() => setAuth(false));
  }, []);
  if (auth === undefined) return null;
  if (!auth) return <form className="card login" onSubmit={e => { e.preventDefault(); act(api('/login', 'POST', login)).then(() => setAuth(true)); }}><h1>DSA HQ</h1><p>Welcome back, {me.greetingName}!</p>{['email', 'password'].map(k => <input key={k} type={k} placeholder={k} required value={login[k]} onChange={e => setLogin({ ...login, [k]: e.target.value })} />)}<button className="primary">Log in</button></form>;
  const Page = PAGES[page] || Dashboard;
  return <div className="shell"><nav><h1>DSA HQ</h1>{Object.keys(PAGES).map(k => { const I = ICONS[k]; return <a key={k} href={'#' + k} className={Page === PAGES[k] ? 'active' : ''}><I size={18} />{k}</a>; })}
    <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}><SunMoon size={18} />Theme</button><button onClick={() => api('/logout', 'POST').then(() => setAuth(false))}><LogOut size={18} />Log out</button></nav>
    <main><Page /><Footer /></main></div>;
}
createRoot(document.getElementById('root')).render(<App />);
