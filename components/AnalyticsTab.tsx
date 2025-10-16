'use client';

import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Target, CategoryIcon } from './Icons';
import { IncomeExpenseChart, MonthlyTrendChart } from './Charts';
import { formatCurrency, getCategoryColor } from '@/lib/utils';

export interface Expense { id: string; category: string; amount: number; date: string }
export interface Category { id: string; name: string; icon?: string }
export interface Stats { income: number; expense: number }

interface AnalyticsTabProps { expenses: Expense[]; categories: Category[]; stats: Stats }

export default function AnalyticsTab({ expenses, categories, stats }: AnalyticsTabProps) {
  const expensesList = expenses.filter((e: Expense) => e.category !== 'Salary');

  return (
    <motion.div
      key="analytics"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="space-y-6"
    >
      <div className="grid md:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <BarChart3 size={18} />
            Income vs Expense
          </h3>
          <div className="h-64">
            <IncomeExpenseChart income={stats.income} expense={stats.expense} />
          </div>
        </div>
        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <TrendingUp size={18} />
            Monthly Trend
          </h3>
          <div className="h-64">
            <MonthlyTrendChart transactions={expenses.map((e: Expense) => ({
              type: e.category === 'Salary' ? 'income' as const : 'expense' as const,
              amount: e.amount,
              date: e.date
            }))} />
          </div>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <h3 className="text-sm font-semibold mb-6 flex items-center gap-2">
          <Target size={18} />
          Category Breakdown
        </h3>
        <div className="space-y-4">
          {categories
            .filter((cat: Category) => cat.name !== 'Salary')
            .map((cat: Category) => {
              const catExpenses = expensesList.filter((e: Expense) => e.category === cat.name);
              const total = catExpenses.reduce((sum: number, e: Expense) => sum + e.amount, 0);
              const percentage = stats.expense > 0 ? (total / stats.expense) * 100 : 0;
              
              if (total === 0) return null;
              
              return (
                <div key={cat.id} className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-2">
                      <CategoryIcon iconName={cat.icon || 'Package'} size={20} className="text-white" />
                      <span className="font-medium">{cat.name}</span>
                      <span className="text-gray-500">({catExpenses.length})</span>
                    </span>
                    <span className="font-semibold">{formatCurrency(total)} ({percentage.toFixed(1)}%)</span>
                  </div>
                  <div className="h-2.5 bg-zinc-900 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                      className="h-full rounded-full"
                      style={{ background: getCategoryColor(cat.name) }}
                    />
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </motion.div>
  );
}
