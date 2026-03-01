import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import {
  BarChart2,
  Brain,
  Calendar,
  Flame,
  Loader2,
  MessageSquare,
  Star,
  User,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { UserProfile } from "../../backend.d";
import { useSubmitFeedback } from "../../hooks/useQueries";
import {
  BADGE_META,
  calcLevel,
  calcXpProgress,
  formatDate,
  getLevelTitle,
} from "../../utils/helpers";

interface ProfilePageProps {
  profile: UserProfile;
}

export function ProfilePage({ profile }: ProfilePageProps) {
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const submitFeedback = useSubmitFeedback();

  const level = calcLevel(profile.xp);
  const xpProgress = calcXpProgress(profile.xp);
  const levelTitle = getLevelTitle(level);

  const handleFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;
    try {
      await submitFeedback.mutateAsync(feedbackText.trim());
      setFeedbackText("");
      setShowFeedback(false);
      toast.success("Thanks for your feedback! 💙");
    } catch {
      toast.error("Failed to submit feedback");
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-6 flex items-center gap-3">
          <User className="w-8 h-8" style={{ color: "oklch(0.82 0.18 168)" }} />
          Profile
        </h1>
      </motion.div>

      {/* Profile hero card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="relative overflow-hidden rounded-2xl p-6"
        style={{
          background:
            "linear-gradient(145deg, oklch(0.19 0.014 265), oklch(0.15 0.01 265))",
          border: "1px solid oklch(0.82 0.18 168 / 0.2)",
        }}
      >
        <div
          className="absolute top-0 right-0 w-40 h-40 rounded-full blur-3xl opacity-10"
          style={{
            background: "oklch(0.82 0.18 168)",
            transform: "translate(30%, -30%)",
          }}
        />

        <div className="relative z-10 flex items-start gap-5">
          {/* Avatar */}
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center font-display text-2xl font-black shrink-0"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.82 0.18 168 / 0.25), oklch(0.72 0.2 290 / 0.25))",
              color: "oklch(0.82 0.18 168)",
              border: "2px solid oklch(0.82 0.18 168 / 0.4)",
              boxShadow: "0 0 24px oklch(0.82 0.18 168 / 0.2)",
            }}
          >
            {profile.username.slice(0, 2).toUpperCase()}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h2 className="font-display text-2xl font-bold">
              {profile.username}
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <span
                className="text-sm font-semibold px-2 py-0.5 rounded-md"
                style={{
                  background: "oklch(0.82 0.18 168 / 0.15)",
                  color: "oklch(0.82 0.18 168)",
                }}
              >
                Lv.{level} {levelTitle}
              </span>
              <span
                className="flex items-center gap-1 text-sm"
                style={{ color: "oklch(0.75 0.22 45)" }}
              >
                <Flame className="w-4 h-4" />
                {Number(profile.streak)} day streak
              </span>
            </div>

            {/* XP bar */}
            <div className="mt-3">
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>{Number(profile.xp)} XP total</span>
                <span>
                  {xpProgress}/100 to Level {level + 1}
                </span>
              </div>
              <div className="h-2 rounded-full bg-secondary overflow-hidden">
                <motion.div
                  className="h-full xp-bar"
                  initial={{ width: 0 }}
                  animate={{ width: `${xpProgress}%` }}
                  transition={{ duration: 1.2, ease: "easeOut", delay: 0.4 }}
                />
              </div>
            </div>

            {/* Join date */}
            <div className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
              <Calendar className="w-3.5 h-3.5" />
              Member since {formatDate(profile.joinDate)}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats grid */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="grid grid-cols-2 gap-4"
      >
        {[
          {
            label: "Quizzes Completed",
            value: Number(profile.quizzesCompleted),
            icon: Brain,
            color: "oklch(0.82 0.18 168)",
          },
          {
            label: "Polls Voted",
            value: Number(profile.pollsParticipated),
            icon: BarChart2,
            color: "oklch(0.72 0.2 290)",
          },
          {
            label: "Badges Earned",
            value: profile.badges.length,
            icon: Star,
            color: "oklch(0.85 0.22 90)",
          },
          {
            label: "Current Streak",
            value: `${Number(profile.streak)}d`,
            icon: Flame,
            color: "oklch(0.75 0.22 45)",
          },
        ].map((stat) => (
          <div key={stat.label} className="card-glass rounded-xl p-5">
            <stat.icon className="w-5 h-5 mb-3" style={{ color: stat.color }} />
            <div className="font-display text-2xl font-bold mb-0.5">
              {stat.value}
            </div>
            <div className="text-xs text-muted-foreground">{stat.label}</div>
          </div>
        ))}
      </motion.div>

      {/* Badges */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card-glass rounded-xl p-6"
      >
        <h3 className="font-display text-lg font-bold mb-4 flex items-center gap-2">
          <Star className="w-5 h-5" style={{ color: "oklch(0.85 0.22 90)" }} />
          Badges
        </h3>

        {profile.badges.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <Star className="w-10 h-10 mx-auto mb-2 opacity-20" />
            <p className="text-sm">
              No badges yet — complete quizzes and activities to earn them!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {profile.badges.map((badge) => {
              const meta = BADGE_META[badge];
              if (!meta) return null;
              return (
                <div
                  key={badge}
                  className="flex items-center gap-3 px-3 py-3 rounded-xl"
                  style={{
                    background: `${meta.color}10`,
                    border: `1px solid ${meta.color}25`,
                  }}
                >
                  <span className="text-2xl">{meta.emoji}</span>
                  <span className="text-sm font-semibold">{meta.label}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Locked badges preview */}
        <div className="mt-4 pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground mb-3">Locked badges</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(BADGE_META)
              .filter(
                ([key]) =>
                  !profile.badges.includes(
                    key as import("../../backend.d").Badge,
                  ),
              )
              .map(([key, meta]) => (
                <div
                  key={key}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg opacity-40"
                  style={{ background: "oklch(0.22 0.016 265)" }}
                >
                  <span className="grayscale">{meta.emoji}</span>
                  <span className="text-xs text-muted-foreground">
                    {meta.label}
                  </span>
                </div>
              ))}
          </div>
        </div>
      </motion.div>

      {/* Feedback button */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
      >
        <Button
          onClick={() => setShowFeedback(true)}
          className="w-full gap-2 font-semibold py-5 rounded-xl"
          style={{
            background: "oklch(0.72 0.2 290 / 0.15)",
            color: "oklch(0.72 0.2 290 / 0.9)",
            border: "1px solid oklch(0.72 0.2 290 / 0.3)",
          }}
        >
          <MessageSquare className="w-4 h-4" />
          Share Feedback
        </Button>
      </motion.div>

      <div className="text-center text-xs text-muted-foreground pb-4">
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground transition-colors"
        >
          caffeine.ai
        </a>
      </div>

      {/* Feedback modal */}
      <AnimatePresence>
        {showFeedback && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={(e) =>
              e.target === e.currentTarget && setShowFeedback(false)
            }
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-2xl"
              style={{
                background: "oklch(0.17 0.012 265)",
                border: "1px solid oklch(0.28 0.018 265)",
              }}
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                <h2 className="font-display text-lg font-bold flex items-center gap-2">
                  <MessageSquare
                    className="w-5 h-5"
                    style={{ color: "oklch(0.72 0.2 290 / 0.9)" }}
                  />
                  Share Feedback
                </h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowFeedback(false)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              <form onSubmit={handleFeedback} className="p-6 space-y-4">
                <p className="text-sm text-muted-foreground">
                  Your feedback helps us improve EngageHub. Share what you love
                  or what could be better!
                </p>
                <Textarea
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Tell us what you think..."
                  className="bg-secondary/50 resize-none"
                  rows={5}
                  maxLength={1000}
                  autoFocus
                />
                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => setShowFeedback(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={submitFeedback.isPending || !feedbackText.trim()}
                    className="flex-1 font-bold"
                    style={{
                      background:
                        "linear-gradient(135deg, oklch(0.72 0.2 290), oklch(0.82 0.18 168))",
                      color: "oklch(0.98 0.002 240)",
                    }}
                  >
                    {submitFeedback.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Sending...
                      </>
                    ) : (
                      "Send Feedback"
                    )}
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
