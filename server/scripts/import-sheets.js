// Reads data/striver.txt, data/faang.tsv, data/pratyush.tsv -> data/questions.json + data/report.json
import fs from 'node:fs';
const TOPICS = ['Learn the Basics','Sorting','Arrays','Binary Search','Strings','Linked Lists','Recursion','Bit Manipulation','Stack & Queue','Sliding Window','Heaps','Greedy','Binary Trees','BST','Graphs','Dynamic Programming','Tries','Advanced Strings'];
const byKey = new Map(), questions = [];
const report = { rows: {}, merged: [], difficultyConflicts: [], needsReview: [] };
const norm = s => s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]/g, '');
const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const lcSlug = u => u.match(/leetcode\.com\/problems\/([^/?]+)/)?.[1];
const add = (arr, item, id) => { if (!arr.some(x => id(x) === id(item))) arr.push(item); };

function upsert({ title, difficulty, topic, pattern, source, links = [], videos = [] }) {
  report.rows[source.name] = (report.rows[source.name] || 0) + 1;
  const keys = [...links.map(lcSlug).filter(Boolean).map(norm), norm(title)];
  let q = keys.map(k => byKey.get(k)).find(Boolean);
  if (!q) {
    let slug = slugify(title), n = 2;
    while (questions.some(x => x.slug === slug)) slug = `${slugify(title)}-${n++}`;
    q = { title, slug, difficulty, topics: [], patterns: [], sources: [], platformLinks: [], resources: [] };
    questions.push(q);
  } else if (q.title !== title) report.merged.push(`${title} => ${q.title}`);
  keys.forEach(k => byKey.set(k, q));
  if (difficulty && q.difficulty && q.difficulty !== difficulty)
    report.difficultyConflicts.push(`${q.title}: ${q.difficulty} vs ${difficulty} (${source.name})`);
  q.difficulty ||= difficulty;
  if (topic) add(q.topics, topic, x => x);
  if (pattern) add(q.patterns, pattern, x => x);
  add(q.sources, source, x => x.name + x.section);
  for (const url of links) {
    const platform = url.includes('leetcode.com') ? 'LeetCode' : url.includes('geeksforgeeks.org') ? 'GeeksforGeeks' : null;
    if (platform) add(q.platformLinks, { platform, url, slug: lcSlug(url) }, x => x.url);
    else add(q.resources, { type: url.includes('youtu') ? 'YouTube' : url.includes('github') ? 'GitHub' : 'Article', url }, x => x.url);
  }
  videos.forEach(url => add(q.resources, { type: 'YouTube', url }, x => x.url));
}
const read = f => fs.readFileSync(`data/${f}`, 'utf8').split(/\r?\n/);

function striver() {
  let section = 0, open = null;
  for (const line of read('striver.txt')) {
    if (/^\d+ remaining/.test(line)) { section++; continue; }
    const m = line.match(/^(\d+)\t([^\t]+)/);
    if (m) { if (open) report.needsReview.push(`Striver #${open.no}: no difficulty found`); open = { no: m[1], title: m[2].trim() }; }
    const d = open && line.match(/\b(Easy|Medium|Hard)\t(LC|GFG|CN)\b/);
    if (!d) continue;
    upsert({ title: open.title, difficulty: d[1], topic: TOPICS[section - 1],
      source: { name: 'Striver A2Z', section: `#${open.no}` } });
    open = null;
  }
}
function faang() {
  let name = 'Destination FAANG';
  for (const line of read('faang.tsv')) {
    if (line.startsWith('NEETCODE 150')) name = 'NeetCode 150';
    if (line.startsWith('Full Courses')) break;
    const c = line.split('\t').map(s => s.trim()).filter(Boolean);
    if (!/^\d+$/.test(c[0]) || !c[3]?.startsWith('http')) continue;
    const companies = c.slice(4, -1).join('; ');
    upsert({ title: c[1], topic: c[2], difficulty: c.at(-1), videos: [c[3]],
      source: { name, section: `#${c[0]}`, description: companies || undefined } });
  }
}
function pratyush() {
  let pattern;
  for (const [i, line] of read('pratyush.tsv').entries()) {
    const c = line.split('\t').map(s => s.trim());
    const raw = (c[1] || '').replace(/^\[(.*?)\]\(.*\)$/, '$1');
    const links = c.slice(2).filter(u => u.startsWith('http'));
    if (!links.length) {
      if (/pattern|^graphs$|^dp /i.test(raw)) pattern = raw.replace(/^\d+\.\s*/, '').replace(/pattern\s*:?/i, '').trim();
      else if (raw) report.needsReview.push(`Pratyush line ${i + 1}: "${raw}" has no link`);
      continue;
    }
    if (!raw) { report.needsReview.push(`Pratyush line ${i + 1}: untitled link ${links[0]}`); continue; }
    const level = raw.match(/\((easy|medium|med|hard)\)/i)?.[1].toLowerCase();
    upsert({ title: raw.replace(/\((easy|medium|med|hard)\)/i, '').replace(/^Episode[- ]?\d+\s*:\s*/i, '').trim(),
      difficulty: level && { easy: 'Easy', medium: 'Medium', med: 'Medium', hard: 'Hard' }[level],
      pattern, links, source: { name: 'Padho with Pratyush', section: pattern } });
  }
}
striver(); faang(); pratyush();
const videos = {};
for (const q of questions) for (const r of q.resources) if (r.type === 'YouTube') (videos[r.url] ||= []).push(q.title);
report.sharedVideos = Object.entries(videos).filter(([, t]) => t.length > 1);
report.uniqueQuestions = questions.length;
fs.writeFileSync('data/questions.json', JSON.stringify(questions, null, 2));
fs.writeFileSync('data/report.json', JSON.stringify(report, null, 2));
console.log(report.rows, 'unique:', questions.length, 'review:', report.needsReview.length);
