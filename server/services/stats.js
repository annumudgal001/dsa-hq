import Question from '../models/Question.js';
export async function getStats() {
  const done = { $cond: [{ $or: [{ $in: ['$learningStatus', ['Solved with Help', 'Solved Independently', 'Mastered']] }, { $eq: ['$platformStatus', 'Accepted'] }] }, 1, 0] };
  const by = (field, unwind) => [...(unwind ? [{ $unwind: '$' + unwind }] : []), { $group: { _id: '$' + field, total: { $sum: 1 }, done: { $sum: done } } }, { $sort: { _id: 1 } }];
  const [s] = await Question.aggregate([{ $facet: { total: by('none'), difficulty: by('difficulty'), sheet: by('sources.name', 'sources'), topic: by('topics', 'topics'), pattern: by('patterns', 'patterns') } }]);
  return { ...s, due: await Question.countDocuments({ 'revision.next': { $lte: new Date() } }) };
}
