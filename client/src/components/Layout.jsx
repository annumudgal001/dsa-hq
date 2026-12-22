import { useState } from 'react';
import { Github, Linkedin, Twitter, Instagram, Mail, Code2 } from 'lucide-react';
import { useData } from '../api';
import me from '../about.json';
import quotes from '../quotes.json';
const ICONS = { email: Mail, github: Github, linkedin: Linkedin, twitter: Twitter, instagram: Instagram, leetcode: Code2 };
const quote = quotes[Math.floor(Math.random() * quotes.length)];
export function Header({ theme, setTheme }) {
  const [profile] = useData('/profile');
  const h = new Date().getHours();
  return <header className="topbar">
    {profile?.photo ? <img className="avatar" src={profile.photo} alt="Profile" /> : <span className="avatar">{(profile?.name || me.greetingName)[0]}</span>}
    <div className="grow"><b>{h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'}, {profile?.name || me.greetingName}</b>{(profile?.tagline || profile?.status) && <small>{[profile.tagline, profile.status].filter(Boolean).join(' · ')}</small>}<small>{quote}</small></div>
    <select aria-label="Theme" value={theme} onChange={e => setTheme(e.target.value)}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select>
  </header>;
}
export const Footer = () => <footer className="bottombar"><span>© {new Date().getFullYear()} {me.name}</span><div>{Object.entries(me.links).map(([k, url]) => { const I = ICONS[k] || Code2; return <a key={k} href={url} target="_blank" rel="noreferrer" aria-label={k}><I size={17} /></a>; })}</div></footer>;
