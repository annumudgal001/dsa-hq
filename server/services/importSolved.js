import Question from '../models/Question.js';
const norm = s => s.toLowerCase().replace(/\(.*?\)/g, '').replace(/&/g, 'and').replace(/\s+i$/, '').replace(/[^a-z0-9]/g, '');
// Takes the JSON saved from https://leetcode.com/api/problems/all/ while logged in
export async function importSolved(body) {
  if (!body?.user_name || !Array.isArray(body.stat_status_pairs)) throw new Error('not a logged-in file');
  const all = await Question.find({}, 'title difficulty learningStatus platformLinks');
  let solved = 0, matched = 0, updated = 0;
  for (const p of body.stat_status_pairs) {
    const slug = p.stat.question__title_slug, ac = p.status === 'ac';
    const keys = [norm(p.stat.question__title), norm(slug)];
    const hits = all.filter(q => q.platformLinks.some(l => l.slug === slug) || (!q.platformLinks.some(l => l.platform === 'LeetCode') && keys.includes(norm(q.title))));
    if (ac) { solved++; if (hits.length) matched++; }
    for (const q of hits) {
      const set = {};
      if (!q.difficulty) set.difficulty = ['Easy', 'Medium', 'Hard'][p.difficulty.level - 1];
      if (ac) { set.platformStatus = 'Accepted'; if (['Not Started', 'Attempted'].includes(q.learningStatus)) set.learningStatus = 'Solved Independently'; updated++; }
      if (!q.platformLinks.some(l => l.slug === slug)) set.$push = { platformLinks: { platform: 'LeetCode', slug, url: `https://leetcode.com/problems/${slug}/` } };
      if (Object.keys(set).length) await Question.updateOne({ _id: q._id }, set);
    }
  }
  return { solved, matched, updated };
}
