'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { CustomSelect } from './CustomSelect';
import { CategoryIcon, Target, Trash2, Plus } from './Icons';
import { formatCurrency, getCategoryColor } from '@/lib/utils';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export interface Category { id: string; name: string; icon?: string }
export interface Budget {
  id: string;
  user_id: string;
  category: string;
  amount: number;
  period: string;
  start_date: string;
  end_date: string;
  spent?: number;
  remaining?: number;
  percentageUsed?: number;
}

interface BudgetsTabProps { budgets: Budget[]; categories: Category[]; onRefresh: () => Promise<void> | void }

export default function BudgetsTab({ budgets, categories, onRefresh }: BudgetsTabProps) {
  const [newBudget, setNewBudget] = useState({ category: '', amount: '', period: 'monthly' });

  const addBudget = async () => {
    if (!newBudget.category || !newBudget.amount) return;
    const today = new Date();
    const startDate = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
    const endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().split('T')[0];

    try {
      await api.createBudget({
        category: newBudget.category,
        amount: parseFloat(newBudget.amount),
        period: newBudget.period,
        start_date: startDate,
        end_date: endDate,
      });
      toast.success('Budget created successfully!');
      await onRefresh();
      setNewBudget({ category: '', amount: '', period: 'monthly' });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to add budget';
      toast.error(message);
    }
  };

  const deleteBudget = async (id: string) => {
    try {
      await api.deleteBudget(id);
      toast.success('Budget deleted successfully!');
      await onRefresh();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to delete budget';
      toast.error(message);
    }
  };

  return (
    <motion.div
      key="budgets"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="space-y-6"
    >
      <div className="glass-card rounded-xl p-6 overflow-visible">
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
          <Plus size={18} />
          Set New Budget
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 overflow-visible">
          <CustomSelect
            value={newBudget.category}
            onChange={(value) => setNewBudget({ ...newBudget, category: value })}
            options={[
              { value: '', label: 'Select category' },
              ...categories.filter((c: Category) => c.name !== 'Salary').map((c: Category) => ({
                value: c.name,
                label: c.name,
                icon: c.icon ? <CategoryIcon iconName={c.icon} size={14} /> : undefined
              }))
            ]}
            className="text-sm"
          />
          <input
            type="number"
            placeholder="Amount (₹)"
            value={newBudget.amount}
            onChange={(e) => setNewBudget({ ...newBudget, amount: e.target.value })}
            className="px-4 py-3 bg-black/30 border border-zinc-800/50 rounded-xl text-white placeholder-gray-500 focus:border-white/30 focus:outline-none text-sm"
          />
          <CustomSelect
            value={newBudget.period}
            onChange={(value) => setNewBudget({ ...newBudget, period: value })}
            options={[
              { value: 'monthly', label: 'Monthly' },
              { value: 'weekly', label: 'Weekly' },
              { value: 'yearly', label: 'Yearly' }
            ]}
            className="text-sm"
          />
          <button
            onClick={addBudget}
            className="px-6 py-3 btn-primary rounded-xl text-sm font-medium"
          >
            Add Budget
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {budgets.length === 0 ? (
          <div className="col-span-full glass-card rounded-xl p-16 text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-zinc-900/50 flex items-center justify-center">
              <Target size={40} className="text-gray-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No budgets set</h3>
            <p className="text-gray-500 text-sm">Set your first budget to track spending!</p>
          </div>
        ) : (
          budgets.map((budget: Budget, idx: number) => {
            const cat = categories.find((c: Category) => c.name === budget.category);
            const percentage = budget.percentageUsed || 0;
            const status = percentage >= 100 ? 'danger' : percentage >= 80 ? 'warning' : 'success';
            
            return (
              <motion.div
                key={budget.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                className="glass-card rounded-xl p-6 group"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                         style={{ background: `${getCategoryColor(budget.category)}20` }}>
                      <CategoryIcon iconName={cat?.icon || 'Package'} size={24} className="text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold">{budget.category}</h4>
                      <p className="text-xs text-gray-500 capitalize">{budget.period}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteBudget(budget.id)}
                    className="opacity-0 group-hover:opacity-100 p-2 hover:bg-red-500/10 rounded-lg transition-all text-red-500"
                  >
                    <Trash2  size={18} />
                  </button>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Spent</span>
                    <span className={`font-semibold ${status === 'danger' ? 'text-red-500' : status === 'warning' ? 'text-yellow-500' : 'text-green-500'}`}>
                      {formatCurrency(budget.spent || 0)} / {formatCurrency(budget.amount)}
                    </span>
                  </div>
                  
                  <div className="h-3 bg-zinc-900 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(percentage, 100)}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                      className={`h-full rounded-full ${
                        status === 'danger' ? 'bg-gradient-to-r from-red-600 to-red-500' : 
                        status === 'warning' ? 'bg-gradient-to-r from-yellow-600 to-yellow-500' : 
                        'bg-gradient-to-r from-green-600 to-green-500'
                      }`}
                    />
                  </div>
                  
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">{percentage.toFixed(1)}% used</span>
                    <span className={`font-medium ${status === 'danger' ? 'text-red-500' : 'text-gray-400'}`}>
                      {formatCurrency(budget.remaining || 0)} left
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </motion.div>
  );
}
