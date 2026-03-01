import { Button } from "@/components/ui/button";
import { BarChart2, BookOpen, Star, Trophy, Users, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export function LandingPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  const features = [
    {
      icon: BookOpen,
      title: "Learn & Grow",
      desc: "Articles, tutorials, and curated content across Tech, Finance, Health & Lifestyle",
      color: "primary",
    },
    {
      icon: Zap,
      title: "Interactive Quizzes",
      desc: "Test your knowledge, earn XP, and unlock badges with every quiz you complete",
      color: "accent",
    },
    {
      icon: BarChart2,
      title: "Live Polls",
      desc: "Share your opinion on trending topics and see how you compare to the community",
      color: "gold",
    },
    {
      icon: Trophy,
      title: "Gamification",
      desc: "Earn XP, level up, maintain streaks, and climb the leaderboard",
      color: "primary",
    },
    {
      icon: Users,
      title: "Community Forum",
      desc: "Connect with fellow learners, share insights, and ask questions",
      color: "accent",
    },
    {
      icon: Star,
      title: "Daily Challenges",
      desc: "Complete daily tasks to earn bonus XP and keep your streak alive",
      color: "gold",
    },
  ];

  return (
    <div className="min-h-screen mesh-bg relative overflow-hidden">
      {/* Decorative orbs */}
      <div
        className="absolute top-0 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-10"
        style={{ background: "oklch(0.82 0.18 168)" }}
      />
      <div
        className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-3xl opacity-8"
        style={{ background: "oklch(0.72 0.2 290)" }}
      />

      {/* Header */}
      <header className="relative z-10 px-6 py-5 flex items-center justify-between max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2"
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center glow-primary"
            style={{ background: "oklch(0.82 0.18 168)" }}
          >
            <Zap className="w-5 h-5" style={{ color: "oklch(0.1 0.01 265)" }} />
          </div>
          <span className="font-display text-xl font-bold text-gradient-primary">
            EngageHub
          </span>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Button
            onClick={() => login()}
            disabled={isLoggingIn}
            className="font-semibold px-6"
            style={{
              background: "oklch(0.82 0.18 168)",
              color: "oklch(0.1 0.01 265)",
            }}
          >
            {isLoggingIn ? "Connecting..." : "Get Started"}
          </Button>
        </motion.div>
      </header>

      {/* Hero */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 border text-sm font-medium"
            style={{
              borderColor: "oklch(0.82 0.18 168 / 0.3)",
              background: "oklch(0.82 0.18 168 / 0.1)",
              color: "oklch(0.82 0.18 168)",
            }}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Your all-in-one learning & engagement platform</span>
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="font-display text-6xl md:text-7xl lg:text-8xl font-black leading-[0.95] mb-6"
        >
          <span className="text-gradient-primary">Learn.</span>
          <br />
          <span className="text-foreground">Compete.</span>
          <br />
          <span className="text-gradient-gold">Grow.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          Join thousands of learners on EngageHub. Complete quizzes, vote on
          polls, read articles, and level up — all in one place.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Button
            size="lg"
            onClick={() => login()}
            disabled={isLoggingIn}
            className="px-10 py-6 text-lg font-bold rounded-xl glow-primary transition-all hover:scale-105"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.82 0.18 168), oklch(0.72 0.2 290))",
              color: "oklch(0.1 0.01 265)",
            }}
          >
            {isLoggingIn ? "Connecting..." : "Join EngageHub Free →"}
          </Button>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex items-center justify-center gap-8 mt-14 text-sm text-muted-foreground"
        >
          {[
            { num: "50+", label: "Articles" },
            { num: "20+", label: "Quizzes" },
            { num: "100+", label: "Active Users" },
            { num: "∞", label: "XP to Earn" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="font-display text-2xl font-bold text-foreground">
                {stat.num}
              </div>
              <div>{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </main>

      {/* Features */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">
            Everything you need to{" "}
            <span className="text-gradient-primary">level up</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Six powerful features working together to keep you engaged and
            growing every day.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="card-glass rounded-xl p-6 group hover:shadow-card-hover transition-all duration-300"
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                style={{
                  background:
                    f.color === "primary"
                      ? "oklch(0.82 0.18 168 / 0.15)"
                      : f.color === "accent"
                        ? "oklch(0.72 0.2 290 / 0.15)"
                        : "oklch(0.85 0.22 90 / 0.15)",
                }}
              >
                <f.icon
                  className="w-5 h-5"
                  style={{
                    color:
                      f.color === "primary"
                        ? "oklch(0.82 0.18 168)"
                        : f.color === "accent"
                          ? "oklch(0.72 0.2 290)"
                          : "oklch(0.85 0.22 90)",
                  }}
                />
              </div>
              <h3 className="font-display text-lg font-bold mb-2">{f.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {f.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border py-6 px-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-primary transition-colors"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
