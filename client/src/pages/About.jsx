import me from '../about.json';
const List = ({ title, items }) => <div className="card"><h3>{title}</h3><ul>{items.map(x => <li key={x}>{x}</li>)}</ul></div>;
export default function About() {
  return <><div className="card"><h2>{me.name} <small>({me.alias})</small></h2><p>{me.title}<br />{me.location} · works from {me.workLocation}</p></div>
    <div className="cards"><List title="Experience" items={me.experience} /><List title="Education" items={me.education} /><List title="Certifications" items={me.certifications} /><List title="Skills" items={me.skills} /><List title="Current focus" items={me.focus} /><List title="Career interests" items={me.interests} /><List title="Languages" items={me.languages} />
      <div className="card"><h3>Projects</h3><ul>{me.projects.map(p => <li key={p.name}>{p.name} · <a href={p.code} target="_blank" rel="noreferrer">code</a>{p.live && <> · <a href={p.live} target="_blank" rel="noreferrer">live</a></>}</li>)}</ul></div></div></>;
}
