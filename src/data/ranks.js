export const RANKS = [
  { name: "Rookie", minPoints: 0, icon: "🌱" },
  { name: "Rising Star", minPoints: 500, icon: "⭐" },
  { name: "Closer", minPoints: 1500, icon: "🔑" },
  { name: "Top Producer", minPoints: 2800, icon: "🚀" },
  { name: "Elite Closer", minPoints: 4000, icon: "💎" },
  { name: "Legend", minPoints: 4950, icon: "👑" },
];

export function getRankForPoints(points) {
  let current = RANKS[0];
  for (const rank of RANKS) {
    if (points >= rank.minPoints) current = rank;
  }
  return current;
}

export function getNextRank(points) {
  return RANKS.find((rank) => rank.minPoints > points) || null;
}
