// Rule-based match scoring between a lost item and a found item (0-100).
// Category 30 + description/title similarity 40 + location 20 + date proximity 10.

const STOP = new Set(['the', 'and', 'with', 'was', 'for', 'near', 'has', 'have', 'its', 'this', 'that', 'from', 'but', 'are', 'lost', 'found', 'left', 'one', 'got', 'very', 'small', 'big']);

const tokens = (text = '') =>
  new Set(
    text.toLowerCase().split(/[^a-z0-9]+/)
      .filter((w) => w.length > 2 && !STOP.has(w))
      .map((w) => (w.endsWith('s') ? w.slice(0, -1) : w))
  );

// overlap coefficient: shared words / size of the smaller set
const overlap = (a, b) => {
  if (!a.size || !b.size) return 0;
  let shared = 0;
  a.forEach((w) => b.has(w) && shared++);
  return shared / Math.min(a.size, b.size);
};

function scorePair(a, b) {
  const reasons = [];
  let score = 0;

  if (a.category === b.category) { score += 30; reasons.push('Same category'); }

  const textScore = overlap(tokens(`${a.title} ${a.title} ${a.description}`), tokens(`${b.title} ${b.title} ${b.description}`));
  if (textScore > 0) { score += Math.round(textScore * 40); if (textScore >= 0.3) reasons.push('Similar description'); }

  const locScore = overlap(tokens(a.location), tokens(b.location));
  if (locScore > 0) { score += Math.round(locScore * 20); reasons.push('Nearby / same location'); }

  const lost = a.type === 'lost' ? a : b;
  const found = a.type === 'found' ? a : b;
  const days = (new Date(found.date) - new Date(lost.date)) / 86400000;
  if (days >= -1 && days <= 30) {
    score += Math.round(10 * (1 - Math.max(0, days) / 30));
    reasons.push(days <= 3 ? 'Found within days of the loss' : 'Found soon after the loss');
  }

  return { score: Math.min(score, 100), reasons };
}

// Rank candidates (already filtered to the opposite type) against one item
function rankMatches(item, candidates, minScore = 25) {
  return candidates
    .map((c) => ({ item: c, ...scorePair(item, c) }))
    .filter((m) => m.score >= minScore)
    .sort((x, y) => y.score - x.score)
    .slice(0, 10);
}

// Normalise typed answers so "Blue " and "blue." compare equal
const normalise = (s = '') => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
function answersMatch(given, expected) {
  const g = normalise(given), e = normalise(expected);
  if (!g || !e) return false;
  return g === e || (g.length >= 3 && e.length >= 3 && (g.includes(e) || e.includes(g)));
}

module.exports = { scorePair, rankMatches, answersMatch, normalise };
