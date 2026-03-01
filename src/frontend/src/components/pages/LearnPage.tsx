import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, BookOpen, Calendar, Tag, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Category } from "../../backend.d";
import type { Article } from "../../backend.d";
import { useAllArticles } from "../../hooks/useQueries";
import { CATEGORY_META, formatDate } from "../../utils/helpers";

const TABS: Array<{ key: "all" | Category; label: string }> = [
  { key: "all", label: "All" },
  { key: Category.tech, label: "Tech" },
  { key: Category.finance, label: "Finance" },
  { key: Category.health, label: "Health" },
  { key: Category.lifestyle, label: "Lifestyle" },
];

export function LearnPage() {
  const [activeTab, setActiveTab] = useState<"all" | Category>("all");
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const { data: articles, isLoading } = useAllArticles();

  const filtered = (articles ?? []).filter(
    (a) => activeTab === "all" || a.category === activeTab,
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3">
          <BookOpen
            className="w-8 h-8"
            style={{ color: "oklch(0.72 0.2 290)" }}
          />
          Learn
        </h1>
        <p className="text-muted-foreground mb-6">
          Curated articles across Tech, Finance, Health & Lifestyle
        </p>
      </motion.div>

      {/* Category tabs */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 mb-6">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          const meta = CATEGORY_META[tab.key];
          return (
            <button
              type="button"
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all border ${
                isActive
                  ? "border-primary/50"
                  : "border-border/50 hover:border-border"
              }`}
              style={
                isActive
                  ? { background: `${meta.color}18`, color: meta.color }
                  : {
                      background: "oklch(0.17 0.012 265)",
                      color: "oklch(0.58 0.02 265)",
                    }
              }
            >
              <span>{meta.emoji}</span>
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Articles grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No articles in this category yet</p>
          <p className="text-sm mt-1">Check back soon for fresh content!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((article, i) => {
            const catMeta =
              CATEGORY_META[article.category] ?? CATEGORY_META.tech;
            return (
              <motion.div
                key={article.id.toString()}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card-glass rounded-xl p-5 cursor-pointer hover:shadow-card-hover transition-all group flex flex-col"
                onClick={() => setSelectedArticle(article)}
              >
                {/* Category badge */}
                <div className="flex items-center justify-between mb-3">
                  <span
                    className="text-xs font-semibold px-2.5 py-1 rounded-full"
                    style={{
                      background: `${catMeta.color}18`,
                      color: catMeta.color,
                      border: `1px solid ${catMeta.color}30`,
                    }}
                  >
                    {catMeta.emoji} {catMeta.label}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(article.createdAt)}
                  </span>
                </div>

                {/* Title */}
                <h3 className="font-display text-base font-bold mb-2 group-hover:text-primary transition-colors line-clamp-2">
                  {article.title}
                </h3>

                {/* Snippet */}
                <p className="text-sm text-muted-foreground line-clamp-3 flex-1 mb-4">
                  {article.body}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5">
                  {article.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2 py-0.5 rounded-md"
                      style={{
                        background: "oklch(0.22 0.016 265)",
                        color: "oklch(0.58 0.02 265)",
                      }}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Article detail modal */}
      <AnimatePresence>
        {selectedArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={(e) =>
              e.target === e.currentTarget && setSelectedArticle(null)
            }
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl"
              style={{
                background: "oklch(0.17 0.012 265)",
                border: "1px solid oklch(0.28 0.018 265)",
              }}
            >
              <div
                className="sticky top-0 flex items-center justify-between px-6 py-4 border-b border-border"
                style={{ background: "oklch(0.17 0.012 265)" }}
              >
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedArticle(null)}
                  className="gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSelectedArticle(null)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              <div className="px-6 py-6">
                {(() => {
                  const catMeta =
                    CATEGORY_META[selectedArticle.category] ??
                    CATEGORY_META.tech;
                  return (
                    <>
                      <div className="flex items-center gap-3 mb-4">
                        <Badge
                          className="text-xs"
                          style={{
                            background: `${catMeta.color}18`,
                            color: catMeta.color,
                            border: `1px solid ${catMeta.color}30`,
                          }}
                        >
                          {catMeta.emoji} {catMeta.label}
                        </Badge>
                        <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatDate(selectedArticle.createdAt)}
                        </span>
                      </div>

                      <h2 className="font-display text-2xl font-bold mb-4">
                        {selectedArticle.title}
                      </h2>

                      <div className="prose prose-invert prose-sm max-w-none text-muted-foreground leading-relaxed mb-6">
                        <p className="whitespace-pre-wrap">
                          {selectedArticle.body}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-4 border-t border-border">
                        <Tag className="w-4 h-4 text-muted-foreground mt-0.5" />
                        {selectedArticle.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-xs px-2 py-1 rounded-md"
                            style={{
                              background: "oklch(0.22 0.016 265)",
                              color: "oklch(0.58 0.02 265)",
                            }}
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </>
                  );
                })()}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
