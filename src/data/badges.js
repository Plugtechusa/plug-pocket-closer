export const BADGES = [
  { id: "first_module", name: "First Steps", icon: "🥇", description: "Complete your first module." },
  { id: "beginner_certified", name: "Beginner Certified", icon: "🏁", description: "Pass every module in the Beginner track." },
  { id: "advanced_certified", name: "Advanced Certified", icon: "🎓", description: "Pass every module in the Advanced track." },
  { id: "master_closer", name: "Master Closer", icon: "👑", description: "Pass every scored module in both tracks." },
  { id: "perfect_score", name: "Perfect Score", icon: "💯", description: "Score 100% on any quiz." },
  { id: "on_fire", name: "On Fire", icon: "🔥", description: "Reach a 3-day activity streak." },
  { id: "unstoppable", name: "Unstoppable", icon: "⚡", description: "Reach a 7-day activity streak." },
  { id: "roleplay_rookie", name: "Roleplay Rookie", icon: "🎭", description: "Practice 5 roleplay scenarios in the Live Simulator." },
];

export function getBadge(id) {
  return BADGES.find((b) => b.id === id) || null;
}
