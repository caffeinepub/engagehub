import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowRight,
  Brain,
  CheckCircle,
  Loader2,
  Star,
  Trophy,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Quiz } from "../../backend.d";
import { useAllQuizzes, useSubmitQuizResult } from "../../hooks/useQueries";
import { CATEGORY_META } from "../../utils/helpers";

type QuizState =
  | { mode: "list" }
  | {
      mode: "playing";
      quiz: Quiz;
      questionIndex: number;
      answers: number[];
      selected: number | null;
    }
  | { mode: "result"; quiz: Quiz; score: number; total: number };

export function QuizzesPage() {
  const [state, setState] = useState<QuizState>({ mode: "list" });
  const { data: quizzes, isLoading } = useAllQuizzes();
  const submitResult = useSubmitQuizResult();

  const startQuiz = (quiz: Quiz) => {
    setState({
      mode: "playing",
      quiz,
      questionIndex: 0,
      answers: [],
      selected: null,
    });
  };

  const selectAnswer = (idx: number) => {
    if (state.mode !== "playing" || state.selected !== null) return;
    setState({ ...state, selected: idx });
  };

  const nextQuestion = () => {
    if (state.mode !== "playing" || state.selected === null) return;
    const newAnswers = [...state.answers, state.selected];
    if (state.questionIndex + 1 < state.quiz.questions.length) {
      setState({
        ...state,
        questionIndex: state.questionIndex + 1,
        answers: newAnswers,
        selected: null,
      });
    } else {
      // Compute score
      const score = newAnswers.reduce((acc, ans, i) => {
        return (
          acc + (ans === Number(state.quiz.questions[i].correctIndex) ? 1 : 0)
        );
      }, 0);
      const total = state.quiz.questions.length;

      submitResult
        .mutateAsync({
          quizId: state.quiz.id,
          score: BigInt(Math.round((score / total) * 100)),
        })
        .catch(() => {});

      toast.success(`Quiz complete! Score: ${score}/${total} 🎯`);
      setState({ mode: "result", quiz: state.quiz, score, total });
    }
  };

  if (state.mode === "playing") {
    const { quiz, questionIndex, selected } = state;
    const q = quiz.questions[questionIndex];
    const progress = ((questionIndex + 1) / quiz.questions.length) * 100;
    const catMeta = CATEGORY_META[quiz.category] ?? CATEGORY_META.tech;

    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            type="button"
            onClick={() => setState({ mode: "list" })}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
          >
            ← Back to quizzes
          </button>
          <span
            className="text-xs font-semibold px-2.5 py-1 rounded-full"
            style={{ background: `${catMeta.color}18`, color: catMeta.color }}
          >
            {catMeta.emoji} {catMeta.label}
          </span>
        </div>

        <div className="mb-6">
          <div className="flex justify-between text-sm text-muted-foreground mb-2">
            <span className="font-medium">{quiz.title}</span>
            <span>
              Q{questionIndex + 1} / {quiz.questions.length}
            </span>
          </div>
          <div className="h-2 rounded-full bg-secondary overflow-hidden">
            <motion.div
              className="h-full xp-bar"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={questionIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <div className="card-glass rounded-2xl p-6 mb-4">
              <h2 className="font-display text-xl font-bold mb-6">
                {q.question}
              </h2>

              <div className="space-y-3">
                {q.options.map((option, i) => {
                  const isSelected = selected === i;
                  const isCorrect =
                    selected !== null && i === Number(q.correctIndex);
                  const isWrong =
                    selected === i && i !== Number(q.correctIndex);

                  return (
                    <button
                      type="button"
                      key={option}
                      onClick={() => selectAnswer(i)}
                      disabled={selected !== null}
                      className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all border ${
                        selected !== null
                          ? isCorrect
                            ? "border-primary bg-primary/10 text-primary"
                            : isWrong
                              ? "border-destructive bg-destructive/10 text-destructive"
                              : "border-border/30 opacity-50"
                          : isSelected
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border hover:border-primary/40 hover:bg-primary/5"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border border-current">
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span className="flex-1">{option}</span>
                        {selected !== null && isCorrect && (
                          <CheckCircle className="w-4 h-4 shrink-0" />
                        )}
                        {isWrong && <XCircle className="w-4 h-4 shrink-0" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {selected !== null && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Button
                  onClick={nextQuestion}
                  className="w-full py-5 font-bold text-base rounded-xl"
                  style={{
                    background:
                      "linear-gradient(135deg, oklch(0.82 0.18 168), oklch(0.72 0.2 290))",
                    color: "oklch(0.1 0.01 265)",
                  }}
                >
                  {questionIndex + 1 < quiz.questions.length
                    ? "Next Question →"
                    : "See Results →"}
                </Button>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  if (state.mode === "result") {
    const { quiz, score, total } = state;
    const percentage = Math.round((score / total) * 100);
    const earned = Math.round(percentage / 10) * 5;
    const isGreat = percentage >= 80;

    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-16 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200 }}
          className="card-glass rounded-2xl p-8"
        >
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl"
            style={{
              background: isGreat
                ? "oklch(0.82 0.18 168 / 0.15)"
                : "oklch(0.85 0.22 90 / 0.15)",
            }}
          >
            {isGreat ? "🏆" : "📚"}
          </div>

          <h2 className="font-display text-3xl font-bold mb-2">
            {isGreat
              ? "Outstanding!"
              : percentage >= 60
                ? "Good effort!"
                : "Keep learning!"}
          </h2>
          <p className="text-muted-foreground mb-6">{quiz.title}</p>

          <div className="text-6xl font-display font-black mb-2 text-gradient-primary">
            {percentage}%
          </div>
          <p className="text-muted-foreground mb-6">
            {score} / {total} correct
          </p>

          {/* XP earned */}
          <div
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl mb-6"
            style={{
              background: "oklch(0.85 0.22 90 / 0.15)",
              border: "1px solid oklch(0.85 0.22 90 / 0.3)",
            }}
          >
            <Star
              className="w-5 h-5"
              style={{ color: "oklch(0.85 0.22 90)" }}
            />
            <span className="font-bold text-gradient-gold">
              +{earned} XP earned
            </span>
          </div>

          {submitResult.isPending && (
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-4">
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving results...
            </div>
          )}

          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => startQuiz(state.quiz)}
            >
              Try Again
            </Button>
            <Button
              className="flex-1 font-bold"
              onClick={() => setState({ mode: "list" })}
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.82 0.18 168), oklch(0.72 0.2 290))",
                color: "oklch(0.1 0.01 265)",
              }}
            >
              Back to Quizzes
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  // Quiz list
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3">
          <Brain className="w-8 h-8 text-primary" />
          Quizzes
        </h1>
        <p className="text-muted-foreground mb-8">
          Test your knowledge and earn XP
        </p>
      </motion.div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-44 rounded-xl" />
          ))}
        </div>
      ) : (quizzes ?? []).length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Brain className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No quizzes available yet</p>
          <p className="text-sm mt-1">Come back soon!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(quizzes ?? []).map((quiz, i) => {
            const catMeta = CATEGORY_META[quiz.category] ?? CATEGORY_META.tech;
            const xpReward = quiz.questions.length * 5;
            return (
              <motion.div
                key={quiz.id.toString()}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="card-glass rounded-xl p-5 hover:shadow-card-hover transition-all group flex flex-col"
              >
                <div className="flex items-start justify-between mb-3">
                  <span
                    className="text-xs font-semibold px-2.5 py-1 rounded-full"
                    style={{
                      background: `${catMeta.color}18`,
                      color: catMeta.color,
                    }}
                  >
                    {catMeta.emoji} {catMeta.label}
                  </span>
                  <span className="text-xs font-bold text-gradient-gold">
                    +{xpReward} XP
                  </span>
                </div>

                <h3 className="font-display text-base font-bold mb-2 group-hover:text-primary transition-colors line-clamp-2 flex-1">
                  {quiz.title}
                </h3>

                <div className="flex items-center gap-2 mb-4">
                  <Brain className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">
                    {quiz.questions.length} question
                    {quiz.questions.length !== 1 ? "s" : ""}
                  </span>
                </div>

                <Button
                  onClick={() => startQuiz(quiz)}
                  className="w-full font-semibold rounded-lg group-hover:glow-primary transition-all"
                  style={{
                    background: "oklch(0.82 0.18 168 / 0.15)",
                    color: "oklch(0.82 0.18 168)",
                    border: "1px solid oklch(0.82 0.18 168 / 0.3)",
                  }}
                >
                  Start Quiz
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
