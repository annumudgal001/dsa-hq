export default function Chip({ name, on, onClick }) {
  const fixed = { Easy: 140, Medium: 45, Hard: 0 }[name];
  const hue = fixed ?? [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 150, 7) + 170;
  return <span className={'chip' + (on === false ? ' off' : '')} style={{ '--h': hue }} onClick={onClick}>{name}</span>;
}
