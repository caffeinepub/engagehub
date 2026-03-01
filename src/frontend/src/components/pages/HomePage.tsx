import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle,
  Crown,
  Flame,
  Loader2,
  Star,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import type { UserProfile } from "../../backend.d";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import {
  useAllArticles,
  useAllChallenges,
  useAllQuizzes,
  useCompleteChallenge,
} from "../../hooks/useQueries";
import {
  CATEGORY_META,
  calcLevel,
  calcXpProgress,
  timeAgo,
  xpToNextLevel,
} from "../../utils/helpers";

interface HomePageProps {
  profile: UserProfile;
  onNavigate: (page: "learn" | "quizzes") => void;
}

export function HomePage({ profile, onNavigate }: HomePageProps) {
  const level = calcLevel(profile.xp);
  const xpProgress = calcXpProgress(profile.xp);
  const toNextLevel = xpToNextLevel(profile.xp);

  const { data: challenges, isLoading: challengesLoading } = useAllChallenges();
  const { data: articles, isLoading: articlesLoading } = useAllArticles();
  const { data: quizzes, isLoading: quizzesLoading } = useAllQuizzes();
  const completeChallenge = useCompleteChallenge();
  const { identity } = useInternetIdentity();

  const currentPrincipal = identity?.getPrincipal();

  const isCompleted = (
    completedBy: import("../../backend.d").Challenge["completedBy"],
  ) => {
    if (!currentPrincipal) return false;
    return completedBy.some(
      (p) => p.toString() === currentPrincipal.toString(),
    );
  };

  const handleComplete = async (challengeId: bigint, title: string) => {
    try {
      await completeChallenge.mutateAsync(challengeId);
      toast.success(`Challenge complete! "${title}" ✨`);
    } catch {
      toast.error("Already completed or something went wrong");
    }
  };

  const recentArticles = (articles ?? []).slice(0, 3);
  const recommendedQuizzes = (quizzes ?? []).slice(0, 2);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Welcome header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between gap-4"
      >
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-bold">
            Welcome back,{" "}
            <span className="text-gradient-primary">{profile.username}</span> 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            Keep your momentum going — you're on a{" "}
            <strong className="text-foreground">
              {Number(profile.streak)}-day streak!
            </strong>
          </p>
        </div>
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-xl shrink-0"
          style={{
            background: "oklch(0.75 0.22 45 / 0.15)",
            border: "1px solid oklch(0.75 0.22 45 / 0.3)",
          }}
        >
          <Flame className="w-5 h-5" style={{ color: "oklch(0.75 0.22 45)" }} />
          <span
            className="font-bold text-lg"
            style={{ color: "oklch(0.75 0.22 45)" }}
          >
            {Number(profile.streak)}
          </span>
        </div>
      </motion.div>

      {/* XP & Level card */}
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
          className="absolute top-0 right-0 w-48 h-48 rounded-full blur-3xl opacity-10"
          style={{
            background: "oklch(0.82 0.18 168)",
            transform: "translate(30%, -30%)",
          }}
        />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center font-display text-xl font-black"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.82 0.18 168 / 0.3), oklch(0.72 0.2 290 / 0.3))",
                  color: "oklch(0.82 0.18 168)",
                  border: "1.5px solid oklch(0.82 0.18 168 / 0.4)",
                }}
              >
                {level}
              </div>
              <div>
                <div className="font-display text-lg font-bold">
                  Level {level}
                </div>
                <div className="text-sm text-muted-foreground">
                  {Number(profile.xp)} total XP
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-muted-foreground">Next level</div>
              <div
                className="font-bold"
                style={{ color: "oklch(0.82 0.18 168)" }}
              >
                {toNextLevel} XP
              </div>
            </div>
          </div>
          <div className="relative h-3 rounded-full overflow-hidden bg-secondary">
            <motion.div
              className="absolute left-0 top-0 h-full xp-bar"
              initial={{ width: 0 }}
              animate={{ width: `${xpProgress}%` }}
              transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
            />
          </div>
          <div className="flex justify-between mt-1.5 text-xs text-muted-foreground">
            <span>Lv.{level}</span>
            <span>{xpProgress}/100 XP</span>
            <span>Lv.{level + 1}</span>
          </div>
        </div>
      </motion.div>

      {/* Stats row */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="grid grid-cols-2 sm:grid-cols-4 gap-3"
      >
        {[
          {
            label: "Quizzes Done",
            value: Number(profile.quizzesCompleted),
            icon: Brain,
            color: "oklch(0.82 0.18 168)",
          },
          {
            label: "Polls Voted",
            value: Number(profile.pollsParticipated),
            icon: CheckCircle,
            color: "oklch(0.72 0.2 290)",
          },
          {
            label: "Badges Earned",
            value: profile.badges.length,
            icon: Star,
            color: "oklch(0.85 0.22 90)",
          },
          {
            label: "Day Streak",
            value: Number(profile.streak),
            icon: Flame,
            color: "oklch(0.75 0.22 45)",
          },
        ].map((stat) => (
          <div key={stat.label} className="card-glass rounded-xl p-4">
            <stat.icon className="w-5 h-5 mb-2" style={{ color: stat.color }} />
            <div className="font-display text-2xl font-bold">{stat.value}</div>
            <div className="text-xs text-muted-foreground">{stat.label}</div>
          </div>
        ))}
      </motion.div>

      {/* Daily Challenges */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-bold flex items-center gap-2">
            <Zap
              className="w-5 h-5"
              style={{ color: "oklch(0.82 0.18 168)" }}
            />
            Daily Challenges
          </h2>
          <Badge variant="secondary" className="text-xs">
            {
              (challenges ?? []).filter((c) => !isCompleted(c.completedBy))
                .length
            }{" "}
            remaining
          </Badge>
        </div>

        {challengesLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
        ) : (challenges ?? []).length === 0 ? (
          <div className="card-glass rounded-xl p-6 text-center text-muted-foreground">
            No challenges available yet. Check back soon!
          </div>
        ) : (
          <div className="space-y-3">
            {(challenges ?? []).map((challenge, i) => {
              const done = isCompleted(challenge.completedBy);
              return (
                <motion.div
                  key={challenge.id.toString()}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i }}
                  className="card-glass rounded-xl p-4 flex items-center gap-4 group"
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                    style={{
                      background: done
                        ? "oklch(0.82 0.18 168 / 0.1)"
                        : "oklch(0.85 0.22 90 / 0.15)",
                      border: `1px solid ${done ? "oklch(0.82 0.18 168 / 0.2)" : "oklch(0.85 0.22 90 / 0.3)"}`,
                    }}
                  >
                    {done ? (
                      <CheckCircle
                        className="w-5 h-5"
                        style={{ color: "oklch(0.82 0.18 168)" }}
                      />
                    ) : (
                      <Zap
                        className="w-5 h-5"
                        style={{ color: "oklch(0.85 0.22 90)" }}
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div
                      className={`font-semibold text-sm ${done ? "line-through text-muted-foreground" : ""}`}
                    >
                      {challenge.title}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                      {challenge.description}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-bold text-gradient-gold">
                      +{Number(challenge.xpReward)} XP
                    </span>
                    {!done && (
                      <Button
                        size="sm"
                        onClick={() =>
                          handleComplete(challenge.id, challenge.title)
                        }
                        disabled={completeChallenge.isPending}
                        className="text-xs px-3"
                        style={{
                          background: "oklch(0.82 0.18 168 / 0.15)",
                          color: "oklch(0.82 0.18 168)",
                          border: "1px solid oklch(0.82 0.18 168 / 0.3)",
                        }}
                      >
                        {completeChallenge.isPending ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          "Complete"
                        )}
                      </Button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.section>

      {/* Pro CTA Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="relative overflow-hidden rounded-2xl p-6"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.72 0.2 290 / 0.2), oklch(0.82 0.18 168 / 0.15))",
          border: "1px solid oklch(0.72 0.2 290 / 0.3)",
        }}
      >
        <div
          className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-20"
          style={{
            background: "oklch(0.72 0.2 290)",
            transform: "translate(30%, -30%)",
          }}
        />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-4 justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Crown
                className="w-5 h-5"
                style={{ color: "oklch(0.85 0.22 90)" }}
              />
              <span className="font-display text-lg font-bold">
                EngageHub Pro
              </span>
              <Badge
                className="text-xs"
                style={{
                  background: "oklch(0.85 0.22 90 / 0.2)",
                  color: "oklch(0.85 0.22 90)",
                  border: "1px solid oklch(0.85 0.22 90 / 0.3)",
                }}
              >
                NEW
              </Badge>
            </div>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-primary" /> 2× XP on
                all activities
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-primary" /> Exclusive
                premium content & quizzes
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-primary" /> Early
                access to new features
              </li>
            </ul>
          </div>
          <Button
            className="shrink-0 font-bold px-6 py-5 rounded-xl"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.72 0.2 290), oklch(0.82 0.18 168))",
              color: "oklch(0.98 0.002 240)",
            }}
          >
            Upgrade to Pro →
          </Button>
        </div>
      </motion.div>

      {/* Recent Content Feed */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h2 className="font-display text-xl font-bold mb-4 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-accent" />
          Latest Articles
        </h2>
        {articlesLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {recentArticles.map((article, i) => {
              const catMeta =
                CATEGORY_META[article.category] ?? CATEGORY_META.tech;
              return (
                <motion.div
                  key={article.id.toString()}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i }}
                  className="card-glass rounded-xl p-4 flex items-center gap-4 hover:shadow-card-hover transition-all cursor-pointer group"
                  onClick={() => onNavigate("learn")}
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-lg shrink-0"
                    style={{ background: `${catMeta.color}20` }}
                  >
                    {catMeta.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm truncate group-hover:text-primary transition-colors">
                      {article.title}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {catMeta.label} · {timeAgo(article.createdAt)}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Recommended Quizzes */}
        <h2 className="font-display text-xl font-bold mt-8 mb-4 flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary" />
          Recommended Quizzes
        </h2>
        {quizzesLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <Skeleton key={i} className="h-16 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {recommendedQuizzes.map((quiz, i) => {
              const catMeta =
                CATEGORY_META[quiz.category] ?? CATEGORY_META.tech;
              return (
                <motion.div
                  key={quiz.id.toString()}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i }}
                  className="card-glass rounded-xl p-4 flex items-center gap-4 hover:shadow-card-hover transition-all cursor-pointer group"
                  onClick={() => onNavigate("quizzes")}
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-lg shrink-0"
                    style={{ background: `${catMeta.color}20` }}
                  >
                    <Brain
                      className="w-5 h-5"
                      style={{ color: catMeta.color }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm truncate group-hover:text-primary transition-colors">
                      {quiz.title}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {quiz.questions.length} questions · {catMeta.label}
                    </div>
                  </div>
                  <div className="shrink-0 text-xs font-bold text-gradient-primary">
                    Start →
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.section>

      <div className="h-8" />
    </div>
  );
}
