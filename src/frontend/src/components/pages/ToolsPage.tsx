import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Calculator,
  DollarSign,
  PiggyBank,
  Plus,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

interface ExpenseRow {
  id: string;
  name: string;
  amount: string;
}

export function ToolsPage() {
  const [income, setIncome] = useState("");
  const [expenses, setExpenses] = useState<ExpenseRow[]>([
    { id: "1", name: "Rent", amount: "" },
    { id: "2", name: "Food", amount: "" },
    { id: "3", name: "Transport", amount: "" },
  ]);

  const incomeNum = Number.parseFloat(income) || 0;
  const totalExpenses = expenses.reduce(
    (sum, e) => sum + (Number.parseFloat(e.amount) || 0),
    0,
  );
  const remaining = incomeNum - totalExpenses;
  const savingsPct =
    incomeNum > 0 ? Math.max(0, (remaining / incomeNum) * 100) : 0;

  const addExpense = () => {
    if (expenses.length >= 5) return;
    setExpenses([
      ...expenses,
      { id: Date.now().toString(), name: "", amount: "" },
    ]);
  };

  const removeExpense = (id: string) => {
    setExpenses(expenses.filter((e) => e.id !== id));
  };

  const updateExpense = (
    id: string,
    field: "name" | "amount",
    value: string,
  ) => {
    setExpenses(
      expenses.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
    );
  };

  const getRemainingColor = () => {
    if (remaining < 0) return "oklch(0.65 0.24 22)";
    if (savingsPct >= 20) return "oklch(0.82 0.18 168)";
    if (savingsPct >= 10) return "oklch(0.85 0.22 90)";
    return "oklch(0.75 0.22 45)";
  };

  const getSavingsLabel = () => {
    if (remaining < 0) return "Over budget!";
    if (savingsPct >= 30) return "Excellent savings 🎉";
    if (savingsPct >= 20) return "Great progress! 👍";
    if (savingsPct >= 10) return "On track ✓";
    return "Consider reducing expenses";
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3">
          <Calculator
            className="w-8 h-8"
            style={{ color: "oklch(0.85 0.22 90)" }}
          />
          Budget Calculator
        </h1>
        <p className="text-muted-foreground mb-8">
          Plan your finances and track your monthly savings
        </p>
      </motion.div>

      <div className="space-y-6">
        {/* Income */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card-glass rounded-xl p-5"
        >
          <Label htmlFor="income" className="font-semibold text-sm mb-2 block">
            Monthly Income
          </Label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="income"
              type="number"
              min="0"
              step="0.01"
              value={income}
              onChange={(e) => setIncome(e.target.value)}
              placeholder="5,000.00"
              className="pl-9 bg-secondary/50 text-lg font-semibold"
            />
          </div>
        </motion.div>

        {/* Expenses */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="card-glass rounded-xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold">Monthly Expenses</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={addExpense}
              disabled={expenses.length >= 5}
              className="gap-2 text-sm"
              style={{ color: "oklch(0.82 0.18 168)" }}
            >
              <Plus className="w-4 h-4" />
              Add ({expenses.length}/5)
            </Button>
          </div>

          <div className="space-y-3">
            {expenses.map((expense) => (
              <div key={expense.id} className="flex gap-3 items-center">
                <Input
                  value={expense.name}
                  onChange={(e) =>
                    updateExpense(expense.id, "name", e.target.value)
                  }
                  placeholder="Category name"
                  className="flex-1 bg-secondary/50 text-sm"
                />
                <div className="relative w-36 shrink-0">
                  <DollarSign className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={expense.amount}
                    onChange={(e) =>
                      updateExpense(expense.id, "amount", e.target.value)
                    }
                    placeholder="0.00"
                    className="pl-7 bg-secondary/50 text-sm"
                  />
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeExpense(expense.id)}
                  className="shrink-0 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Results */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-xl p-6 relative overflow-hidden"
          style={{
            background:
              "linear-gradient(145deg, oklch(0.19 0.014 265), oklch(0.15 0.01 265))",
            border: "1px solid oklch(0.85 0.22 90 / 0.2)",
          }}
        >
          <div
            className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10"
            style={{
              background: "oklch(0.85 0.22 90)",
              transform: "translate(30%, -30%)",
            }}
          />

          <h3 className="font-display text-lg font-bold mb-5 relative z-10">
            Monthly Summary
          </h3>

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            {[
              {
                icon: DollarSign,
                label: "Total Income",
                value: `$${incomeNum.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
                color: "oklch(0.82 0.18 168)",
              },
              {
                icon: TrendingUp,
                label: "Total Expenses",
                value: `$${totalExpenses.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
                color: "oklch(0.75 0.22 45)",
              },
              {
                icon: PiggyBank,
                label: "Remaining",
                value: `$${remaining.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
                color: getRemainingColor(),
              },
            ].map((item) => (
              <div
                key={item.label}
                className="p-4 rounded-xl"
                style={{ background: "oklch(0.22 0.016 265 / 0.5)" }}
              >
                <item.icon
                  className="w-5 h-5 mb-2"
                  style={{ color: item.color }}
                />
                <div
                  className="font-display text-xl font-bold"
                  style={{ color: item.color }}
                >
                  {item.value}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {item.label}
                </div>
              </div>
            ))}
          </div>

          {/* Savings progress */}
          <div className="relative z-10">
            <div className="flex justify-between text-sm mb-2">
              <span className="font-semibold">Savings Rate</span>
              <span
                className="font-bold"
                style={{ color: getRemainingColor() }}
              >
                {savingsPct.toFixed(1)}%
              </span>
            </div>
            <div className="h-3 rounded-full bg-secondary overflow-hidden mb-2">
              <motion.div
                className="h-full rounded-full transition-all"
                style={{
                  background:
                    remaining < 0
                      ? "oklch(0.65 0.24 22)"
                      : "linear-gradient(90deg, oklch(0.82 0.18 168), oklch(0.72 0.2 290))",
                  boxShadow: `0 0 10px ${getRemainingColor()}50`,
                }}
                animate={{
                  width: `${Math.min(100, Math.max(0, savingsPct))}%`,
                }}
                transition={{ duration: 0.6 }}
              />
            </div>
            <p
              className="text-sm font-medium"
              style={{ color: getRemainingColor() }}
            >
              {getSavingsLabel()}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Financial experts recommend saving 20%+ of your income each month.
            </p>
          </div>
        </motion.div>

        {/* Tips */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="card-glass rounded-xl p-5"
        >
          <h3 className="font-display font-bold mb-3">💡 Money Tips</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span style={{ color: "oklch(0.82 0.18 168)" }}>→</span>
              <span>The 50/30/20 rule: 50% needs, 30% wants, 20% savings</span>
            </li>
            <li className="flex items-start gap-2">
              <span style={{ color: "oklch(0.82 0.18 168)" }}>→</span>
              <span>Build a 3–6 month emergency fund before investing</span>
            </li>
            <li className="flex items-start gap-2">
              <span style={{ color: "oklch(0.82 0.18 168)" }}>→</span>
              <span>Automate savings — pay yourself first every month</span>
            </li>
            <li className="flex items-start gap-2">
              <span style={{ color: "oklch(0.82 0.18 168)" }}>→</span>
              <span>
                Track discretionary spending to find savings opportunities
              </span>
            </li>
          </ul>
        </motion.div>
      </div>
    </div>
  );
}
