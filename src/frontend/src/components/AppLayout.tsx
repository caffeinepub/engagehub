import { Button } from "@/components/ui/button";
import {
  BarChart2,
  BookOpen,
  Brain,
  Calculator,
  Home,
  LogOut,
  Menu,
  Trophy,
  User,
  Users,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { UserProfile } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { calcLevel, calcXpProgress } from "../utils/helpers";

type Page =
  | "home"
  | "learn"
  | "quizzes"
  | "polls"
  | "tools"
  | "community"
  | "leaderboard"
  | "profile";

interface NavItem {
  id: Page;
  label: string;
  icon: React.ElementType;
}

const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "learn", label: "Learn", icon: BookOpen },
  { id: "quizzes", label: "Quizzes", icon: Brain },
  { id: "polls", label: "Polls", icon: BarChart2 },
  { id: "tools", label: "Tools", icon: Calculator },
  { id: "community", label: "Community", icon: Users },
  { id: "leaderboard", label: "Leaderboard", icon: Trophy },
  { id: "profile", label: "Profile", icon: User },
];

interface AppLayoutProps {
  profile: UserProfile;
  children: (page: Page, setPage: (p: Page) => void) => React.ReactNode;
}

export function AppLayout({ profile, children }: AppLayoutProps) {
  const [activePage, setActivePage] = useState<Page>("home");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { clear } = useInternetIdentity();

  const level = calcLevel(profile.xp);
  const xpProgress = calcXpProgress(profile.xp);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-60 bg-sidebar border-r border-sidebar-border shrink-0">
        {/* Logo */}
        <div className="px-5 py-5 border-b border-sidebar-border">
          <div className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center glow-primary shrink-0"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.82 0.18 168), oklch(0.72 0.2 290))",
              }}
            >
              <Zap
                className="w-4 h-4"
                style={{ color: "oklch(0.1 0.01 265)" }}
              />
            </div>
            <span className="font-display text-lg font-bold text-gradient-primary">
              EngageHub
            </span>
          </div>
        </div>

        {/* User mini-card */}
        <div className="px-4 py-4 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.82 0.18 168 / 0.25), oklch(0.72 0.2 290 / 0.25))",
                color: "oklch(0.82 0.18 168)",
                border: "1.5px solid oklch(0.82 0.18 168 / 0.4)",
              }}
            >
              {profile.username.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-sm truncate">
                {profile.username}
              </div>
              <div className="text-xs text-muted-foreground">Level {level}</div>
            </div>
          </div>
          {/* XP bar */}
          <div className="mt-3">
            <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
              <span>{Number(profile.xp)} XP</span>
              <span>{xpProgress}/100</span>
            </div>
            <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
              <motion.div
                className="h-full xp-bar"
                initial={{ width: 0 }}
                animate={{ width: `${xpProgress}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto scrollbar-hide">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                type="button"
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group ${
                  isActive
                    ? "bg-primary/15 text-primary border-l-2"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                }`}
                style={
                  isActive ? { borderLeftColor: "oklch(0.82 0.18 168)" } : {}
                }
              >
                <item.icon
                  className={`w-4 h-4 shrink-0 ${isActive ? "text-primary" : "group-hover:text-sidebar-foreground"}`}
                />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t border-sidebar-border">
          <button
            type="button"
            onClick={() => clear()}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-all"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 bottom-0 z-50 w-64 bg-sidebar border-r border-sidebar-border flex flex-col lg:hidden"
            >
              {/* Mobile sidebar header */}
              <div className="px-5 py-5 border-b border-sidebar-border flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center glow-primary"
                    style={{
                      background:
                        "linear-gradient(135deg, oklch(0.82 0.18 168), oklch(0.72 0.2 290))",
                    }}
                  >
                    <Zap
                      className="w-4 h-4"
                      style={{ color: "oklch(0.1 0.01 265)" }}
                    />
                  </div>
                  <span className="font-display text-lg font-bold text-gradient-primary">
                    EngageHub
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSidebarOpen(false)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              {/* User mini-card */}
              <div className="px-4 py-4 border-b border-sidebar-border">
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold"
                    style={{
                      background:
                        "linear-gradient(135deg, oklch(0.82 0.18 168 / 0.25), oklch(0.72 0.2 290 / 0.25))",
                      color: "oklch(0.82 0.18 168)",
                      border: "1.5px solid oklch(0.82 0.18 168 / 0.4)",
                    }}
                  >
                    {profile.username.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-semibold text-sm">
                      {profile.username}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Level {level}
                    </div>
                  </div>
                </div>
              </div>

              {/* Nav */}
              <nav className="flex-1 px-3 py-4 space-y-0.5">
                {NAV_ITEMS.map((item) => {
                  const isActive = activePage === item.id;
                  return (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => {
                        setActivePage(item.id);
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                        isActive
                          ? "bg-primary/15 text-primary border-l-2"
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                      }`}
                      style={
                        isActive
                          ? { borderLeftColor: "oklch(0.82 0.18 168)" }
                          : {}
                      }
                    >
                      <item.icon className="w-4 h-4 shrink-0" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>

              <div className="px-3 py-4 border-t border-sidebar-border">
                <button
                  type="button"
                  onClick={() => clear()}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-all"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  Sign Out
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile top bar */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-border bg-card/50 backdrop-blur-sm shrink-0">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-2">
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.82 0.18 168), oklch(0.72 0.2 290))",
              }}
            >
              <Zap
                className="w-3.5 h-3.5"
                style={{ color: "oklch(0.1 0.01 265)" }}
              />
            </div>
            <span className="font-display font-bold text-gradient-primary">
              EngageHub
            </span>
          </div>
          <div className="text-xs font-mono text-muted-foreground px-2 py-1 rounded-md bg-secondary">
            Lv.{level}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto scrollbar-hide">
          {children(activePage, setActivePage)}
        </main>

        {/* Mobile bottom nav */}
        <nav className="lg:hidden flex border-t border-border bg-card/80 backdrop-blur-sm shrink-0">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                type="button"
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`flex-1 flex flex-col items-center gap-1 py-2.5 text-xs font-medium transition-all ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="hidden sm:block">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
