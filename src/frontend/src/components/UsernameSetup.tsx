import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, Loader2, User, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useCreateUser } from "../hooks/useQueries";

export function UsernameSetup() {
  const [username, setUsername] = useState("");
  const createUser = useCreateUser();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (!trimmed || trimmed.length < 3) {
      toast.error("Username must be at least 3 characters");
      return;
    }
    if (trimmed.length > 20) {
      toast.error("Username must be under 20 characters");
      return;
    }
    try {
      await createUser.mutateAsync(trimmed);
      toast.success("Welcome to EngageHub! 🚀");
    } catch {
      toast.error("Failed to create profile. Try again.");
    }
  };

  return (
    <div className="min-h-screen mesh-bg flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <div className="card-glass rounded-2xl p-8 text-center">
          {/* Logo */}
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center glow-primary mx-auto mb-6"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.82 0.18 168), oklch(0.72 0.2 290))",
            }}
          >
            <Zap className="w-8 h-8" style={{ color: "oklch(0.1 0.01 265)" }} />
          </div>

          <h1 className="font-display text-3xl font-bold mb-2">Welcome!</h1>
          <p className="text-muted-foreground mb-8">
            Choose a username to get started on EngageHub
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose a username..."
                className="pl-9 bg-secondary/50 border-border/60 focus:border-primary"
                maxLength={20}
                autoFocus
              />
            </div>

            <div className="text-xs text-muted-foreground text-left">
              3–20 characters, letters and numbers only
            </div>

            <Button
              type="submit"
              className="w-full py-5 font-bold text-base rounded-xl"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.82 0.18 168), oklch(0.72 0.2 290))",
                color: "oklch(0.1 0.01 265)",
              }}
              disabled={createUser.isPending || username.trim().length < 3}
            >
              {createUser.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <ArrowRight className="w-4 h-4 mr-2" />
              )}
              {createUser.isPending ? "Creating profile..." : "Enter EngageHub"}
            </Button>
          </form>

          <div className="mt-6 flex items-center gap-3 text-xs text-muted-foreground">
            <div className="flex-1 h-px bg-border" />
            <span>Powered by Internet Identity</span>
            <div className="flex-1 h-px bg-border" />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
