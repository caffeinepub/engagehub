import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  ArrowUp,
  Loader2,
  MessageCircle,
  Plus,
  Send,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { ForumThread } from "../../backend.d";
import {
  useAllThreads,
  useCreateReply,
  useCreateThread,
  useRepliesForThread,
  useThread,
  useUpvoteThread,
} from "../../hooks/useQueries";
import { shortPrincipal, timeAgo } from "../../utils/helpers";

type CommunityView = { mode: "list" } | { mode: "thread"; threadId: bigint };

export function CommunityPage() {
  const [view, setView] = useState<CommunityView>({ mode: "list" });
  const [showNewThread, setShowNewThread] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [replyText, setReplyText] = useState("");

  const { data: threads, isLoading: threadsLoading } = useAllThreads();
  const threadIdForQuery = view.mode === "thread" ? view.threadId : null;
  const { data: threadDetail, isLoading: threadLoading } =
    useThread(threadIdForQuery);
  const { data: replies, isLoading: repliesLoading } =
    useRepliesForThread(threadIdForQuery);

  const createThread = useCreateThread();
  const createReply = useCreateReply();
  const upvoteThread = useUpvoteThread();

  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) {
      toast.error("Please fill in both title and body");
      return;
    }
    try {
      await createThread.mutateAsync({
        title: newTitle.trim(),
        body: newBody.trim(),
      });
      setNewTitle("");
      setNewBody("");
      setShowNewThread(false);
      toast.success("Thread posted! 💬");
    } catch {
      toast.error("Failed to create thread");
    }
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || view.mode !== "thread") return;
    try {
      await createReply.mutateAsync({
        threadId: view.threadId,
        body: replyText.trim(),
      });
      setReplyText("");
      toast.success("Reply posted!");
    } catch {
      toast.error("Failed to post reply");
    }
  };

  const handleUpvote = async (thread: ForumThread) => {
    try {
      await upvoteThread.mutateAsync(thread.id);
    } catch {
      toast.error("Failed to upvote");
    }
  };

  // Thread detail view
  if (view.mode === "thread") {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <button
          type="button"
          onClick={() => setView({ mode: "list" })}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to threads
        </button>

        {threadLoading ? (
          <Skeleton className="h-40 rounded-xl mb-4" />
        ) : threadDetail ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="card-glass rounded-xl p-6 mb-6"
          >
            <h2 className="font-display text-2xl font-bold mb-3">
              {threadDetail.title}
            </h2>
            <p className="text-muted-foreground text-sm leading-relaxed mb-4">
              {threadDetail.body}
            </p>
            <div className="flex items-center justify-between">
              <div className="text-xs text-muted-foreground">
                <span className="font-mono">
                  {shortPrincipal(threadDetail.authorId)}
                </span>
                {" · "}
                {timeAgo(threadDetail.createdAt)}
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleUpvote(threadDetail)}
                  disabled={upvoteThread.isPending}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all hover:bg-primary/10 hover:text-primary"
                  style={{ color: "oklch(0.58 0.02 265)" }}
                >
                  <ArrowUp className="w-4 h-4" />
                  {Number(threadDetail.upvotes)}
                </button>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MessageCircle className="w-3.5 h-3.5" />
                  {Number(threadDetail.replyCount)}
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}

        {/* Replies */}
        <h3 className="font-display font-bold mb-4">
          {repliesLoading
            ? "Loading replies..."
            : `${(replies ?? []).length} Replies`}
        </h3>

        {repliesLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <Skeleton key={i} className="h-24 rounded-xl" />
            ))}
          </div>
        ) : (replies ?? []).length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-sm">
            No replies yet. Be the first to respond!
          </div>
        ) : (
          <div className="space-y-3 mb-6">
            {(replies ?? []).map((reply, i) => (
              <motion.div
                key={`${reply.threadId}-${i}`}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="card-glass rounded-xl p-4"
              >
                <div className="text-sm leading-relaxed mb-2">{reply.body}</div>
                <div className="text-xs text-muted-foreground">
                  <span className="font-mono">
                    {shortPrincipal(reply.authorId)}
                  </span>
                  {" · "}
                  {timeAgo(reply.createdAt)}
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Reply form */}
        <form
          onSubmit={handleReply}
          className="card-glass rounded-xl p-4 flex gap-3"
        >
          <Textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Write a reply..."
            className="flex-1 resize-none bg-secondary/50 min-h-[60px]"
            rows={2}
          />
          <Button
            type="submit"
            disabled={createReply.isPending || !replyText.trim()}
            className="self-end"
            style={{
              background: "oklch(0.82 0.18 168 / 0.15)",
              color: "oklch(0.82 0.18 168)",
              border: "1px solid oklch(0.82 0.18 168 / 0.3)",
            }}
          >
            {createReply.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </form>
      </div>
    );
  }

  // Thread list view
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between gap-4 mb-8"
      >
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3">
            <Users
              className="w-8 h-8"
              style={{ color: "oklch(0.72 0.2 290)" }}
            />
            Community
          </h1>
          <p className="text-muted-foreground">
            Connect, share, and learn together
          </p>
        </div>
        <Button
          onClick={() => setShowNewThread(true)}
          className="shrink-0 gap-2 font-semibold"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.82 0.18 168), oklch(0.72 0.2 290))",
            color: "oklch(0.1 0.01 265)",
          }}
        >
          <Plus className="w-4 h-4" />
          New Thread
        </Button>
      </motion.div>

      {threadsLoading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : (threads ?? []).length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No threads yet</p>
          <p className="text-sm mt-1">Start the conversation!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {(threads ?? []).map((thread, i) => (
            <motion.div
              key={thread.id.toString()}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card-glass rounded-xl p-5 cursor-pointer hover:shadow-card-hover transition-all group"
              onClick={() => setView({ mode: "thread", threadId: thread.id })}
            >
              <h3 className="font-display font-bold mb-1.5 group-hover:text-primary transition-colors line-clamp-2">
                {thread.title}
              </h3>
              <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                {thread.body}
              </p>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <span className="font-mono">
                    {shortPrincipal(thread.authorId)}
                  </span>
                  <span>·</span>
                  <span>{timeAgo(thread.createdAt)}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <ArrowUp className="w-3.5 h-3.5" />
                    {Number(thread.upvotes)}
                  </div>
                  <div className="flex items-center gap-1">
                    <MessageCircle className="w-3.5 h-3.5" />
                    {Number(thread.replyCount)}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* New Thread Modal */}
      <AnimatePresence>
        {showNewThread && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={(e) =>
              e.target === e.currentTarget && setShowNewThread(false)
            }
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg rounded-2xl"
              style={{
                background: "oklch(0.17 0.012 265)",
                border: "1px solid oklch(0.28 0.018 265)",
              }}
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                <h2 className="font-display text-lg font-bold">New Thread</h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowNewThread(false)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              <form onSubmit={handleCreateThread} className="p-6 space-y-4">
                <div>
                  <label
                    htmlFor="thread-title"
                    className="text-sm font-semibold block mb-1.5"
                  >
                    Title
                  </label>
                  <Input
                    id="thread-title"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="What's on your mind?"
                    className="bg-secondary/50"
                    maxLength={120}
                    autoFocus
                  />
                </div>
                <div>
                  <label
                    htmlFor="thread-body"
                    className="text-sm font-semibold block mb-1.5"
                  >
                    Body
                  </label>
                  <Textarea
                    id="thread-body"
                    value={newBody}
                    onChange={(e) => setNewBody(e.target.value)}
                    placeholder="Share your thoughts, questions, or ideas..."
                    className="bg-secondary/50 resize-none"
                    rows={5}
                    maxLength={2000}
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => setShowNewThread(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 font-bold"
                    disabled={
                      createThread.isPending ||
                      !newTitle.trim() ||
                      !newBody.trim()
                    }
                    style={{
                      background:
                        "linear-gradient(135deg, oklch(0.82 0.18 168), oklch(0.72 0.2 290))",
                      color: "oklch(0.1 0.01 265)",
                    }}
                  >
                    {createThread.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />{" "}
                        Posting...
                      </>
                    ) : (
                      "Post Thread"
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
