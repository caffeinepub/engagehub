import type { Badge } from "../backend.d";

// ── XP helpers ──────────────────────────────────────────────────────────────
export function calcLevel(xp: bigint): number {
  return Math.floor(Number(xp) / 100);
}

export function calcXpProgress(xp: bigint): number {
  return Number(xp) % 100;
}

export function xpToNextLevel(xp: bigint): number {
  return 100 - calcXpProgress(xp);
}

// ── Time helpers ────────────────────────────────────────────────────────────
export function timeAgo(nsTimestamp: bigint): string {
  const ms = Number(nsTimestamp) / 1_000_000;
  const diff = Date.now() - ms;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (days > 30) return new Date(ms).toLocaleDateString();
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return "just now";
}

export function formatDate(nsTimestamp: bigint): string {
  const ms = Number(nsTimestamp) / 1_000_000;
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// ── Principal helpers ───────────────────────────────────────────────────────
export function shortPrincipal(principal: { toString(): string }): string {
  const str = principal.toString();
  if (str.length <= 12) return str;
  return `${str.slice(0, 5)}...${str.slice(-4)}`;
}

// ── Badge helpers ───────────────────────────────────────────────────────────
export const BADGE_META: Record<
  Badge,
  { emoji: string; label: string; color: string }
> = {
  firstQuiz: { emoji: "🎯", label: "First Quiz", color: "oklch(0.75 0.22 45)" },
  quizMaster: {
    emoji: "🧠",
    label: "Quiz Master",
    color: "oklch(0.82 0.18 168)",
  },
  pollVoter: { emoji: "🗳️", label: "Poll Voter", color: "oklch(0.72 0.2 290)" },
  streakStarter: {
    emoji: "🔥",
    label: "Streak Starter",
    color: "oklch(0.75 0.22 45)",
  },
  forumPoster: {
    emoji: "💬",
    label: "Forum Poster",
    color: "oklch(0.82 0.18 168)",
  },
  top10: { emoji: "🏆", label: "Top 10", color: "oklch(0.85 0.22 90)" },
};

// ── Category helpers ────────────────────────────────────────────────────────
export const CATEGORY_META: Record<
  string,
  { label: string; color: string; emoji: string }
> = {
  tech: { label: "Tech", color: "oklch(0.82 0.18 168)", emoji: "💻" },
  finance: { label: "Finance", color: "oklch(0.85 0.22 90)", emoji: "💰" },
  health: { label: "Health", color: "oklch(0.72 0.2 290 / 0.9)", emoji: "🏥" },
  lifestyle: { label: "Lifestyle", color: "oklch(0.75 0.22 45)", emoji: "✨" },
  all: { label: "All", color: "oklch(0.58 0.02 265)", emoji: "🌐" },
};

// ── Number formatting ───────────────────────────────────────────────────────
export function formatNumber(n: number | bigint): string {
  const num = typeof n === "bigint" ? Number(n) : n;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return num.toString();
}

// ── Level title ─────────────────────────────────────────────────────────────
export function getLevelTitle(level: number): string {
  if (level >= 50) return "Legend";
  if (level >= 30) return "Master";
  if (level >= 20) return "Expert";
  if (level >= 10) return "Advanced";
  if (level >= 5) return "Intermediate";
  return "Beginner";
}
