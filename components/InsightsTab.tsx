'use client';

import { motion } from 'framer-motion';
import { MessageCircle, AlertTriangle, BarChart3, Lightbulb, Target, CheckCircle2, AlertCircle } from './Icons';
import { formatCurrency } from '@/lib/utils';

export interface Expense { category: string; amount: number }
export interface Budget { category: string; percentageUsed?: number }
export interface Stats { income: number; expense: number; balance: number }

interface InsightsTabProps { expenses: Expense[]; budgets: Budget[]; stats: Stats }

export default function InsightsTab({ expenses, budgets, stats }: InsightsTabProps) {
  const expensesList = expenses.filter((e: Expense) => e.category !== 'Salary');
  const avgDailyExpense = expensesList.length > 0 ? stats.expense / 30 : 0;
  const topCategory = expensesList.length > 0 
    ? expensesList.reduce((acc: Record<string, number>, e: Expense) => {
        acc[e.category] = (acc[e.category] || 0) + e.amount;
        return acc;
      }, {})
    : {};
  const topCategoryName = Object.keys(topCategory).reduce((a, b) => topCategory[a] > topCategory[b] ? a : b, '');
  const overBudgets = budgets.filter((b: Budget) => (b.percentageUsed || 0) > 100);
  
  const insights = [
    {
      iconComponent: Lightbulb,
      title: 'Average Daily Spending',
      value: formatCurrency(avgDailyExpense),
      description: 'Based on last 30 days',
      type: 'info' as const
    },
    {
      iconComponent: Target,
      title: 'Top Spending Category',
      value: topCategoryName || 'N/A',
      description: topCategoryName ? formatCurrency(topCategory[topCategoryName]) : 'No data',
      type: 'info' as const
    },
    {
      iconComponent: stats.balance >= 0 ? CheckCircle2 : AlertTriangle,
      title: 'Financial Health',
      value: stats.balance >= 0 ? 'Positive' : 'Negative',
      description: stats.balance >= 0 ? 'You are saving money!' : 'Spending exceeds income',
      type: stats.balance >= 0 ? 'success' as const : 'warning' as const
    },
    {
      iconComponent: overBudgets.length > 0 ? AlertCircle : Target,
      title: 'Budget Status',
      value: overBudgets.length > 0 ? `${overBudgets.length} Over Budget` : 'All On Track',
      description: overBudgets.length > 0 ? 'Some budgets exceeded' : 'Keep up the good work!',
      type: overBudgets.length > 0 ? 'danger' as const : 'success' as const
    },
  ];

  return (
    <motion.div
      key="insights"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {insights.map((insight, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="glass-card rounded-xl p-6"
          >
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-xl flex items-center justify-center"
                   style={{ background: `${insight.type === 'success' ? '#22c55e' : insight.type === 'danger' ? '#ef4444' : insight.type === 'warning' ? '#f59e0b' : '#3b82f6'}20` }}>
                <insight.iconComponent size={28} className="text-white" />
              </div>
              <div className="flex-1">
                <h4 className="text-sm text-gray-400 mb-1">{insight.title}</h4>
                <p className="text-2xl font-bold mb-1">{insight.value}</p>
                <p className="text-xs text-gray-500">{insight.description}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="glass-card rounded-xl p-6">
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
          <MessageCircle size={18} />
          Smart Recommendations
        </h3>
        <div className="space-y-3">
          {stats.balance < 0 && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle size={20} className="text-red-500" />
                </div>
                <div>
                  <h5 className="font-medium text-red-500 mb-1">Negative Balance Alert</h5>
                  <p className="text-sm text-gray-400">Your expenses exceed your income. Consider reviewing your spending habits.</p>
                </div>
              </div>
            </div>
          )}
          {overBudgets.length > 0 && (
            <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center flex-shrink-0">
                  <BarChart3 size={20} className="text-yellow-500" />
                </div>
                <div>
                  <h5 className="font-medium text-yellow-500 mb-1">Budget Exceeded</h5>
                  <p className="text-sm text-gray-400">
                    {overBudgets.length} {overBudgets.length === 1 ? 'budget has' : 'budgets have'} been exceeded. Review your {overBudgets.map((b: Budget) => b.category).join(', ')} spending.
                  </p>
                </div>
              </div>
            </div>
          )}
          {stats.balance >= 0 && overBudgets.length === 0 && (
            <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
              <div className="flex items-start gap-3">
                <span className="text-2xl">🎉</span>
                <div>
                  <h5 className="font-medium text-green-500 mb-1">Great Job!</h5>
                  <p className="text-sm text-gray-400">You&apos;re managing your finances well. Keep tracking your expenses!</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
