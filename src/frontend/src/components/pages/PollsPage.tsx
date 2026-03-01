import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart2, Loader2, Users } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useAllPolls, useVotePoll } from "../../hooks/useQueries";
import { timeAgo } from "../../utils/helpers";

export function PollsPage() {
  const { data: polls, isLoading } = useAllPolls();
  const votePoll = useVotePoll();
  const [votedPolls, setVotedPolls] = useState<Record<string, number>>({});

  const handleVote = async (pollId: bigint, optionIndex: number) => {
    const key = pollId.toString();
    if (votedPolls[key] !== undefined) return;

    try {
      setVotedPolls((prev) => ({ ...prev, [key]: optionIndex }));
      await votePoll.mutateAsync({ pollId, optionIndex: BigInt(optionIndex) });
      toast.success("Vote recorded! 🗳️");
    } catch {
      setVotedPolls((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
      toast.error("Failed to record vote. Try again.");
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3">
          <BarChart2
            className="w-8 h-8"
            style={{ color: "oklch(0.72 0.2 290)" }}
          />
          Polls
        </h1>
        <p className="text-muted-foreground mb-8">
          Share your opinion and see how the community votes
        </p>
      </motion.div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
      ) : (polls ?? []).length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <BarChart2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No polls available yet</p>
          <p className="text-sm mt-1">Check back soon for new polls!</p>
        </div>
      ) : (
        <div className="space-y-5">
          {(polls ?? []).map((poll, pi) => {
            const key = poll.id.toString();
            const votedIndex = votedPolls[key] ?? null;
            const hasVoted = votedIndex !== null;
            const totalVotes = poll.votes.reduce((a, b) => a + Number(b), 0);

            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: pi * 0.07 }}
                className="card-glass rounded-xl p-6"
              >
                {/* Poll question */}
                <div className="flex items-start justify-between gap-4 mb-5">
                  <h3 className="font-display text-lg font-bold">
                    {poll.question}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground shrink-0">
                    <Users className="w-3.5 h-3.5" />
                    {totalVotes} vote{totalVotes !== 1 ? "s" : ""}
                  </div>
                </div>

                {/* Options */}
                <div className="space-y-3">
                  {poll.options.map((option, i) => {
                    const optionVotes = Number(poll.votes[i] ?? 0);
                    const pct =
                      totalVotes > 0
                        ? Math.round((optionVotes / totalVotes) * 100)
                        : 0;
                    const isSelected = votedIndex === i;

                    return (
                      <div key={`${key}-${option}`}>
                        {hasVoted ? (
                          // Show results after voting
                          <div
                            className={`rounded-lg p-3 relative overflow-hidden ${isSelected ? "ring-1 ring-primary/50" : ""}`}
                            style={{ background: "oklch(0.22 0.016 265)" }}
                          >
                            {/* Animated bar fill */}
                            <motion.div
                              className="absolute inset-y-0 left-0 rounded-lg"
                              style={{
                                background: isSelected
                                  ? "oklch(0.82 0.18 168 / 0.15)"
                                  : "oklch(0.72 0.2 290 / 0.08)",
                              }}
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{
                                duration: 0.8,
                                delay: 0.1 * i,
                                ease: "easeOut",
                              }}
                            />
                            <div className="relative flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                {isSelected && (
                                  <div
                                    className="w-2 h-2 rounded-full"
                                    style={{
                                      background: "oklch(0.82 0.18 168)",
                                    }}
                                  />
                                )}
                                <span
                                  className={`text-sm font-medium ${isSelected ? "text-primary" : "text-foreground"}`}
                                >
                                  {option}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">
                                  {optionVotes}
                                </span>
                                <span
                                  className={`text-sm font-bold ${isSelected ? "text-primary" : "text-muted-foreground"}`}
                                >
                                  {pct}%
                                </span>
                              </div>
                            </div>
                          </div>
                        ) : (
                          // Voteable option
                          <button
                            type="button"
                            onClick={() => handleVote(poll.id, i)}
                            disabled={votePoll.isPending}
                            className="w-full text-left px-4 py-3 rounded-lg text-sm font-medium border border-border/50 hover:border-primary/40 hover:bg-primary/5 transition-all flex items-center justify-between group"
                          >
                            <span>{option}</span>
                            {votePoll.isPending ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />
                            ) : (
                              <span className="text-xs text-muted-foreground group-hover:text-primary transition-colors">
                                Vote →
                              </span>
                            )}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {!hasVoted && (
                  <p className="text-xs text-muted-foreground mt-3">
                    Click an option to cast your vote · {totalVotes} vote
                    {totalVotes !== 1 ? "s" : ""} · {timeAgo(poll.createdAt)}
                  </p>
                )}
                {hasVoted && (
                  <p className="text-xs text-muted-foreground mt-3">
                    You voted · {totalVotes} total vote
                    {totalVotes !== 1 ? "s" : ""} · {timeAgo(poll.createdAt)}
                  </p>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
