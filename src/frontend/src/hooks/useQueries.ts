import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Category } from "../backend.d";
import { useActor } from "./useActor";

// ── User Queries ────────────────────────────────────────────────────────────

export function useCallerProfile() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["callerProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useLeaderboard() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["leaderboard"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getLeaderboard();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (username: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.createUser(username);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["callerProfile"] });
    },
  });
}

export function useUpdateStreak() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      return actor.updateStreak();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["callerProfile"] });
    },
  });
}

// ── Article Queries ─────────────────────────────────────────────────────────

export function useAllArticles() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["articles"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllArticles();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useArticlesByCategory(category: Category | "all") {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["articles", category],
    queryFn: async () => {
      if (!actor) return [];
      if (category === "all") return actor.getAllArticles();
      return actor.getArticlesByCategory(category);
    },
    enabled: !!actor && !isFetching,
  });
}

// ── Quiz Queries ────────────────────────────────────────────────────────────

export function useAllQuizzes() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["quizzes"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllQuizzes();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useQuiz(quizId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["quiz", quizId?.toString()],
    queryFn: async () => {
      if (!actor || quizId === null) return null;
      return actor.getQuiz(quizId);
    },
    enabled: !!actor && !isFetching && quizId !== null,
  });
}

export function useSubmitQuizResult() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      quizId,
      score,
    }: { quizId: bigint; score: bigint }) => {
      if (!actor) throw new Error("Not connected");
      return actor.submitQuizResult(quizId, score);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["callerProfile"] });
      queryClient.invalidateQueries({ queryKey: ["quizzes"] });
    },
  });
}

// ── Poll Queries ────────────────────────────────────────────────────────────

export function useAllPolls() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["polls"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPolls();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useVotePoll() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      pollId,
      optionIndex,
    }: { pollId: bigint; optionIndex: bigint }) => {
      if (!actor) throw new Error("Not connected");
      return actor.votePoll(pollId, optionIndex);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["polls"] });
      queryClient.invalidateQueries({ queryKey: ["callerProfile"] });
    },
  });
}

// ── Challenge Queries ───────────────────────────────────────────────────────

export function useAllChallenges() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["challenges"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllChallenges();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCompleteChallenge() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (challengeId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.completeChallenge(challengeId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["challenges"] });
      queryClient.invalidateQueries({ queryKey: ["callerProfile"] });
    },
  });
}

// ── Forum Queries ───────────────────────────────────────────────────────────

export function useAllThreads() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["threads"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllThreads();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useThread(threadId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["thread", threadId?.toString()],
    queryFn: async () => {
      if (!actor || threadId === null) return null;
      return actor.getThread(threadId);
    },
    enabled: !!actor && !isFetching && threadId !== null,
  });
}

export function useRepliesForThread(threadId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["replies", threadId?.toString()],
    queryFn: async () => {
      if (!actor || threadId === null) return [];
      return actor.getRepliesForThread(threadId);
    },
    enabled: !!actor && !isFetching && threadId !== null,
  });
}

export function useCreateThread() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ title, body }: { title: string; body: string }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createThread(title, body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["threads"] });
      queryClient.invalidateQueries({ queryKey: ["callerProfile"] });
    },
  });
}

export function useCreateReply() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      threadId,
      body,
    }: { threadId: bigint; body: string }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createReply(threadId, body);
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({
        queryKey: ["replies", vars.threadId.toString()],
      });
      queryClient.invalidateQueries({ queryKey: ["threads"] });
    },
  });
}

export function useUpvoteThread() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (threadId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.upvoteThread(threadId);
    },
    onSuccess: (_, threadId) => {
      queryClient.invalidateQueries({ queryKey: ["threads"] });
      queryClient.invalidateQueries({
        queryKey: ["thread", threadId.toString()],
      });
    },
  });
}

// ── Feedback ────────────────────────────────────────────────────────────────

export function useSubmitFeedback() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async (message: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.submitFeedback(message);
    },
  });
}
