import { Github, Linkedin, Twitter, Instagram, Mail, Code2 } from 'lucide-react';
import me from '../profile.json';
const ICONS = { email: Mail, github: Github, linkedin: Linkedin, twitter: Twitter, instagram: Instagram, leetcode: Code2 };
const List = ({ title, items }) => <div><h4>{title}</h4><ul>{items.map(x => <li key={x}>{x}</li>)}</ul></div>;
export default function Footer() {
  return <footer className="card">
    <div className="row between"><div><h3>{me.name} <small>({me.alias})</small></h3><p>{me.title} · {me.location}</p></div>
      <div className="row">{Object.entries(me.links).map(([k, url]) => { const I = ICONS[k] || Code2; return <a className="iconbtn" key={k} href={url} target="_blank" rel="noreferrer" aria-label={k} title={k}><I size={18} /></a>; })}</div></div>
    <details><summary>About me</summary><div className="cards">
      <List title="Experience" items={me.experience} /><List title="Education" items={me.education} /><List title="Certifications" items={me.certifications} /><List title="Current focus" items={me.focus} /><List title="Career interests" items={me.interests} />
      <div><h4>Projects</h4><ul>{me.projects.map(p => <li key={p.name}>{p.name} · <a href={p.code} target="_blank" rel="noreferrer">code</a>{p.live && <> · <a href={p.live} target="_blank" rel="noreferrer">live</a></>}</li>)}</ul></div>
    </div><p><b>Skills:</b> {me.skills.join(', ')}</p><p>Work base: {me.workLocation}. Languages: {me.languages.join(', ')}.</p></details>
    <p>© {new Date().getFullYear()} {me.name} · DSA HQ</p>
  </footer>;
}
