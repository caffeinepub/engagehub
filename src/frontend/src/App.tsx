import { Toaster } from "@/components/ui/sonner";
import { Loader2, Zap } from "lucide-react";
import { AppLayout } from "./components/AppLayout";
import { LandingPage } from "./components/LandingPage";
import { UsernameSetup } from "./components/UsernameSetup";
import { CommunityPage } from "./components/pages/CommunityPage";
import { HomePage } from "./components/pages/HomePage";
import { LeaderboardPage } from "./components/pages/LeaderboardPage";
import { LearnPage } from "./components/pages/LearnPage";
import { PollsPage } from "./components/pages/PollsPage";
import { ProfilePage } from "./components/pages/ProfilePage";
import { QuizzesPage } from "./components/pages/QuizzesPage";
import { ToolsPage } from "./components/pages/ToolsPage";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useCallerProfile } from "./hooks/useQueries";

function LoadingScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background">
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center glow-primary"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.82 0.18 168), oklch(0.72 0.2 290))",
        }}
      >
        <Zap className="w-7 h-7" style={{ color: "oklch(0.1 0.01 265)" }} />
      </div>
      <div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span className="text-sm">Loading EngageHub...</span>
      </div>
    </div>
  );
}

export default function App() {
  const { identity, isInitializing, isLoggingIn } = useInternetIdentity();
  const { data: profile, isLoading: profileLoading } = useCallerProfile();

  // Show loading during auth initialization
  if (isInitializing || isLoggingIn) {
    return (
      <>
        <LoadingScreen />
        <Toaster richColors />
      </>
    );
  }

  // Not logged in → landing page
  if (!identity) {
    return (
      <>
        <LandingPage />
        <Toaster richColors />
      </>
    );
  }

  // Logged in but profile loading
  if (profileLoading) {
    return (
      <>
        <LoadingScreen />
        <Toaster richColors />
      </>
    );
  }

  // Logged in but no profile → username setup
  if (!profile) {
    return (
      <>
        <UsernameSetup />
        <Toaster richColors />
      </>
    );
  }

  // Fully authenticated with profile
  return (
    <>
      <AppLayout profile={profile}>
        {(page, setPage) => {
          switch (page) {
            case "home":
              return (
                <HomePage
                  profile={profile}
                  onNavigate={(dest) => setPage(dest)}
                />
              );
            case "learn":
              return <LearnPage />;
            case "quizzes":
              return <QuizzesPage />;
            case "polls":
              return <PollsPage />;
            case "tools":
              return <ToolsPage />;
            case "community":
              return <CommunityPage />;
            case "leaderboard":
              return <LeaderboardPage />;
            case "profile":
              return <ProfilePage profile={profile} />;
            default:
              return (
                <HomePage
                  profile={profile}
                  onNavigate={(dest) => setPage(dest)}
                />
              );
          }
        }}
      </AppLayout>
      <Toaster richColors />
    </>
  );
}
