import { Skeleton } from "@/components/ui/skeleton";
import { Brain, Crown, Flame, Loader2, Trophy } from "lucide-react";
import { motion } from "motion/react";
import type { UserProfile } from "../../backend.d";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { useLeaderboard } from "../../hooks/useQueries";
import { BADGE_META, calcLevel, formatNumber } from "../../utils/helpers";

const RANK_META: Record<
  number,
  { emoji: string; color: string; glow: string }
> = {
  1: {
    emoji: "🥇",
    color: "oklch(0.85 0.22 90)",
    glow: "oklch(0.85 0.22 90 / 0.4)",
  },
  2: {
    emoji: "🥈",
    color: "oklch(0.75 0.01 265)",
    glow: "oklch(0.75 0.01 265 / 0.3)",
  },
  3: {
    emoji: "🥉",
    color: "oklch(0.75 0.22 45)",
    glow: "oklch(0.75 0.22 45 / 0.4)",
  },
};

interface RankRowProps {
  user: UserProfile;
  rank: number;
  isCurrentUser: boolean;
}

function RankRow({ user, rank, isCurrentUser }: RankRowProps) {
  const level = calcLevel(user.xp);
  const rankMeta = RANK_META[rank];

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: rank * 0.06 }}
      className={`flex items-center gap-4 px-5 py-4 rounded-xl transition-all ${
        isCurrentUser ? "ring-1 ring-primary/50" : "hover:bg-secondary/30"
      }`}
      style={
        isCurrentUser
          ? { background: "oklch(0.82 0.18 168 / 0.08)" }
          : rank <= 3
            ? { background: `${rankMeta.color}08` }
            : { background: "oklch(0.17 0.012 265 / 0.5)" }
      }
    >
      {/* Rank */}
      <div className="w-10 text-center shrink-0">
        {rank <= 3 ? (
          <span className="text-xl">{rankMeta.emoji}</span>
        ) : (
          <span className="font-display text-lg font-bold text-muted-foreground">
            #{rank}
          </span>
        )}
      </div>

      {/* Avatar */}
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
        style={{
          background: isCurrentUser
            ? "oklch(0.82 0.18 168 / 0.2)"
            : rank <= 3
              ? `${rankMeta.color}20`
              : "oklch(0.22 0.016 265)",
          color: isCurrentUser
            ? "oklch(0.82 0.18 168)"
            : rank <= 3
              ? rankMeta.color
              : "oklch(0.58 0.02 265)",
          border: isCurrentUser
            ? "1.5px solid oklch(0.82 0.18 168 / 0.4)"
            : rank <= 3
              ? `1.5px solid ${rankMeta.color}40`
              : "1.5px solid oklch(0.28 0.018 265)",
          boxShadow: rank <= 3 ? `0 0 12px ${rankMeta.glow}` : undefined,
        }}
      >
        {user.username.slice(0, 2).toUpperCase()}
      </div>

      {/* Name & Level */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm truncate">
            {user.username}
          </span>
          {isCurrentUser && (
            <span
              className="text-xs px-1.5 py-0.5 rounded font-medium shrink-0"
              style={{
                background: "oklch(0.82 0.18 168 / 0.15)",
                color: "oklch(0.82 0.18 168)",
              }}
            >
              you
            </span>
          )}
        </div>
        <div className="text-xs text-muted-foreground">Level {level}</div>
      </div>

      {/* Badges */}
      <div className="hidden sm:flex items-center gap-1 shrink-0">
        {user.badges.slice(0, 3).map((badge) => (
          <span
            key={badge}
            title={BADGE_META[badge]?.label}
            className="text-sm"
          >
            {BADGE_META[badge]?.emoji ?? "🏅"}
          </span>
        ))}
        {user.badges.length > 3 && (
          <span className="text-xs text-muted-foreground">
            +{user.badges.length - 3}
          </span>
        )}
      </div>

      {/* Stats */}
      <div className="text-right shrink-0">
        <div
          className="font-display font-bold text-lg"
          style={{
            color:
              rank === 1
                ? "oklch(0.85 0.22 90)"
                : rank <= 3
                  ? rankMeta.color
                  : "oklch(0.82 0.18 168)",
          }}
        >
          {formatNumber(user.xp)}
        </div>
        <div className="text-xs text-muted-foreground">XP</div>
      </div>
    </motion.div>
  );
}

export function LeaderboardPage() {
  const { data: leaderboard, isLoading } = useLeaderboard();
  const { identity } = useInternetIdentity();
  const currentPrincipal = identity?.getPrincipal();

  const isCurrentUser = (user: UserProfile) => {
    if (!currentPrincipal) return false;
    return user.id.toString() === currentPrincipal.toString();
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3">
          <Trophy
            className="w-8 h-8"
            style={{ color: "oklch(0.85 0.22 90)" }}
          />
          Leaderboard
        </h1>
        <p className="text-muted-foreground mb-8">
          Top earners ranked by total XP
        </p>
      </motion.div>

      {/* Top 3 podium */}
      {!isLoading &&
        (leaderboard ?? []).length >= 3 &&
        (() => {
          const top3 = (leaderboard ?? []).slice(0, 3);
          const [first, second, third] = top3;
          return (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex items-end justify-center gap-3 mb-8 px-4"
            >
              {/* 2nd place */}
              <div className="flex flex-col items-center gap-2 w-28">
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg"
                  style={{
                    background: "oklch(0.75 0.01 265 / 0.15)",
                    border: "2px solid oklch(0.75 0.01 265 / 0.5)",
                    color: "oklch(0.75 0.01 265)",
                  }}
                >
                  {second.username.slice(0, 2).toUpperCase()}
                </div>
                <div className="text-xs font-semibold text-center truncate w-full">
                  {second.username}
                </div>
                <div
                  className="w-full rounded-t-lg py-4 text-center"
                  style={{
                    background: "oklch(0.75 0.01 265 / 0.1)",
                    height: "60px",
                  }}
                >
                  <span className="text-lg">🥈</span>
                </div>
              </div>

              {/* 1st place */}
              <div className="flex flex-col items-center gap-2 w-32">
                <Crown
                  className="w-6 h-6"
                  style={{ color: "oklch(0.85 0.22 90)" }}
                />
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center font-bold text-xl"
                  style={{
                    background: "oklch(0.85 0.22 90 / 0.15)",
                    border: "2.5px solid oklch(0.85 0.22 90 / 0.6)",
                    color: "oklch(0.85 0.22 90)",
                    boxShadow: "0 0 20px oklch(0.85 0.22 90 / 0.4)",
                  }}
                >
                  {first.username.slice(0, 2).toUpperCase()}
                </div>
                <div className="text-sm font-bold text-center truncate w-full">
                  {first.username}
                </div>
                <div
                  className="w-full rounded-t-lg py-4 text-center"
                  style={{
                    background: "oklch(0.85 0.22 90 / 0.15)",
                    height: "80px",
                  }}
                >
                  <span className="text-2xl">🥇</span>
                </div>
              </div>

              {/* 3rd place */}
              <div className="flex flex-col items-center gap-2 w-28">
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg"
                  style={{
                    background: "oklch(0.75 0.22 45 / 0.15)",
                    border: "2px solid oklch(0.75 0.22 45 / 0.5)",
                    color: "oklch(0.75 0.22 45)",
                  }}
                >
                  {third.username.slice(0, 2).toUpperCase()}
                </div>
                <div className="text-xs font-semibold text-center truncate w-full">
                  {third.username}
                </div>
                <div
                  className="w-full rounded-t-lg py-4 text-center"
                  style={{
                    background: "oklch(0.75 0.22 45 / 0.1)",
                    height: "45px",
                  }}
                >
                  <span className="text-lg">🥉</span>
                </div>
              </div>
            </motion.div>
          );
        })()}

      {/* Full rankings */}
      <div className="card-glass rounded-2xl overflow-hidden">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between text-xs text-muted-foreground font-medium">
          <span>RANK / PLAYER</span>
          <div className="flex items-center gap-8">
            <span className="hidden sm:block">BADGES</span>
            <span>XP</span>
          </div>
        </div>

        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-16 rounded-xl" />
            ))}
          </div>
        ) : (leaderboard ?? []).length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Trophy className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p>No players yet. Be the first!</p>
          </div>
        ) : (
          <div className="p-3 space-y-1">
            {(leaderboard ?? []).map((user, i) => (
              <RankRow
                key={user.id.toString()}
                user={user}
                rank={i + 1}
                isCurrentUser={isCurrentUser(user)}
              />
            ))}
          </div>
        )}
      </div>

      <div className="h-8" />
    </div>
  );
}
