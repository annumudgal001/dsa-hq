import Question from '../models/Question.js';
import { Admin, Submission } from '../models/index.js';
const LIMIT = 10, COOLDOWN = 15 * 6e4, DAY = 864e5;
const norm = s => s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]/g, '');
export function allowance(a) {
  const runs = a.runs.filter(d => Date.now() - d < DAY);
  const next = runs.length >= LIMIT ? +runs[0] + DAY : runs.length ? +runs.at(-1) + COOLDOWN : 0;
  return { left: LIMIT - runs.length, limit: LIMIT, next: next > Date.now() ? new Date(next) : null, lastSync: a.lastSync, lastResult: a.lastResult, profile: a.profile, calendar: a.calendar };
}
let busy = false;
export async function sync() {
  const a = await Admin.findOne();
  if (busy || !a.leetcode || allowance(a).next) return allowance(a);
  busy = true;
  try {
    a.runs = [...a.runs.filter(d => Date.now() - d < DAY), new Date()];
    await a.save();
    const res = await fetch('https://leetcode.com/graphql', {
      method: 'POST', signal: AbortSignal.timeout(15000),
      headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com' },
      body: JSON.stringify({ variables: { u: a.leetcode }, query: 'query($u:String!){matchedUser(username:$u){submitStatsGlobal{acSubmissionNum{difficulty count}} userCalendar{submissionCalendar}} recentAcSubmissionList(username:$u,limit:20){id title titleSlug timestamp}}' })
    });
    if (!res.ok) throw new Error(`LeetCode returned ${res.status}`);
    const { data } = await res.json();
    if (!data?.matchedUser) throw new Error(`LeetCode user "${a.leetcode}" not found. Fix the username in Admin`);
    const all = await Question.find({}, 'title platformLinks learningStatus');
    let matched = 0, skipped = 0;
    for (const s of data.recentAcSubmissionList) {
      const q = all.find(x => x.platformLinks.some(l => l.slug === s.titleSlug)) || all.find(x => norm(x.title) === norm(s.titleSlug));
      if (!q) { skipped++; continue; }
      matched++;
      if (await Submission.exists({ submissionId: s.id })) continue;
      const update = { platformStatus: 'Accepted' };
      if (['Not Started', 'Attempted'].includes(q.learningStatus)) update.learningStatus = 'Solved Independently';
      if (!q.platformLinks.some(l => l.platform === 'LeetCode')) update.$push = { platformLinks: { platform: 'LeetCode', slug: s.titleSlug, url: `https://leetcode.com/problems/${s.titleSlug}/` } };
      await Question.updateOne({ _id: q._id }, update);
      await Submission.create({ submissionId: s.id, slug: s.titleSlug, title: s.title, at: new Date(s.timestamp * 1000), question: q._id });
    }
    a.profile = data.matchedUser.submitStatsGlobal.acSubmissionNum;
    a.calendar = data.matchedUser.userCalendar?.submissionCalendar;
    a.lastSync = new Date();
    a.lastResult = data.recentAcSubmissionList.length ? `${matched} matched, ${skipped} not in your bank` : 'No recent solves returned: turn on "Display my submission history" in LeetCode privacy settings';
    await a.save();
  } catch (e) { a.lastResult = 'Failed: ' + e.message; await a.save(); }
  finally { busy = false; }
  return allowance(a);
}
export const autoSync = async () => {
  const a = await Admin.findOne();
  if (!a.lastSync || Date.now() - a.lastSync > 5 * 36e5) await sync();
};
