// Adds the Infosys SP DSE sheet (SQL/pandas left out). Safe to rerun.
import mongoose from 'mongoose';
import Question from '../models/Question.js';
const LIST = `1 E Two Sum|2940 H Find Building Where Alice and Bob Can Meet|2612 H Minimum Reverse Operations|2338 H Count the Number of Ideal Arrays|3467 E Transform Array by Parity|3165 H Maximum Sum of Subsequence With Non-adjacent Elements|3457 M Eat Pizzas!|3 M Longest Substring Without Repeating Characters|2829 M Determine the Minimum Sum of a k-avoiding Array|2418 E Sort the People|2827 H Number of Beautiful Integers in the Range|1124 M Longest Well-Performing Interval|2233 M Maximum Product After K Increments|2382 H Maximum Segment Sum After Removals|2463 H Minimum Total Distance Traveled|2457 M Minimum Addition to Make Integer Beautiful|2445 M Number of Nodes With Value One|1540 M Can Convert String in K Moves|2597 M The Number of Beautiful Subsets|1872 H Stone Game VIII|1798 M Maximum Number of Consecutive Values You Can Make|121 E Best Time to Buy and Sell Stock|2834 M Find the Minimum Possible Sum of a Beautiful Array|20 E Valid Parentheses|3449 H Maximize the Minimum Game Score|1946 M Largest Number After Mutating Substring|3336 H Find the Number of Subsequences With Equal GCD|88 E Merge Sorted Array|31 M Next Permutation|9 E Palindrome Number|26 E Remove Duplicates from Sorted Array|53 M Maximum Subarray|344 E Reverse String|14 E Longest Common Prefix|48 M Rotate Image|42 H Trapping Rain Water|242 E Valid Anagram|238 M Product of Array Except Self|509 E Fibonacci Number|7 M Reverse Integer|322 M Coin Change|15 M 3Sum|49 M Group Anagrams|22 M Generate Parentheses|189 M Rotate Array|54 M Spiral Matrix|56 M Merge Intervals|128 M Longest Consecutive Sequence|151 M Reverse Words in a String|215 M Kth Largest Element in an Array|912 M Sort an Array|167 M Two Sum II - Input Array Is Sorted|283 E Move Zeroes|28 E Find the Index of the First Occurrence in a String|2149 M Rearrange Array Elements by Sign|5 M Longest Palindromic Substring|200 M Number of Islands|131 M Palindrome Partitioning|2 M Add Two Numbers|540 M Single Element in a Sorted Array|25 H Reverse Nodes in k-Group|70 E Climbing Stairs|69 E Sqrt(x)|21 E Merge Two Sorted Lists|268 E Missing Number|198 M House Robber|134 M Gas Station|628 E Maximum Product of Three Numbers|18 M 4Sum|76 H Minimum Window Substring|875 M Koko Eating Bananas|122 M Best Time to Buy and Sell Stock II|78 M Subsets|11 M Container With Most Water|232 E Implement Queue using Stacks|33 M Search in Rotated Sorted Array|704 E Binary Search|205 E Isomorphic Strings|709 E To Lower Case|1431 E Kids With the Greatest Number of Candies|560 M Subarray Sum Equals K|39 M Combination Sum|104 E Maximum Depth of Binary Tree|8 M String to Integer (atoi)|55 M Jump Game|853 M Car Fleet|4 H Median of Two Sorted Arrays|72 M Edit Distance|1071 E Greatest Common Divisor of Strings|287 M Find the Duplicate Number|1255 H Maximum Score Words Formed by Letters|125 E Valid Palindrome|40 M Combination Sum II|50 M Pow(x, n)|12 M Integer to Roman|13 E Roman to Integer`;
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
await mongoose.connect(process.env.MONGODB_URI);
let added = 0, linked = 0;
for (const row of LIST.split('|')) {
  const [, id, d, title] = row.match(/^(\d+) (\w) (.+)$/);
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const all = await Question.find({}, 'title slug platformLinks sources');
  const hits = all.filter(q => q.platformLinks.some(l => l.slug === slug) || q.slug === slug || norm(q.title) === norm(title));
  const source = { name: 'Infosys SP DSE 100', section: `#${id}` };
  const link = { platform: 'LeetCode', platformId: id, slug, url: `https://leetcode.com/problems/${slug}/` };
  if (!hits.length) {
    await Question.create({ title, slug, difficulty: { E: 'Easy', M: 'Medium', H: 'Hard' }[d], sources: [source], platformLinks: [link], flags: { interview: true } });
    added++; continue;
  }
  linked++;
  for (const q of hits) {
    const push = {};
    if (!q.sources.some(s => s.name === source.name)) push.sources = source;
    if (!q.platformLinks.some(l => l.platform === 'LeetCode')) push.platformLinks = link;
    await Question.updateOne({ _id: q._id }, { $set: { 'flags.interview': true }, ...(Object.keys(push).length && { $push: push }) });
  }
}
console.log(`${linked} already in your bank, ${added} added`);
await mongoose.disconnect();
