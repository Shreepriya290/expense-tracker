'use client';

import { motion } from 'framer-motion';
import { CustomSelect } from './CustomSelect';
import { CategoryIcon, FileText, Edit, Trash2 } from './Icons';
import { formatCurrency, formatDate, getCategoryColor } from '@/lib/utils';

export interface Expense {
  id: string;
  user_id: string;
  amount: number;
  category: string;
  description?: string;
  date: string;
  payment_method?: string;
  tags?: string[];
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  color?: string;
  icon?: string;
  type?: string;
}

export type FilterState = { category: string; search: string; dateRange: string };

export interface ExpensesTabProps {
  filteredExpenses: Expense[];
  categories: Category[];
  filter: FilterState;
  setFilter: React.Dispatch<React.SetStateAction<FilterState>>;
  sortBy: 'date' | 'amount' | 'category';
  setSortBy: (value: 'date' | 'amount' | 'category') => void;
  sortOrder: 'asc' | 'desc';
  setSortOrder: (value: 'asc' | 'desc') => void;
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

export function ExpensesTab({ filteredExpenses, categories, filter, setFilter, sortBy, setSortBy, sortOrder, setSortOrder, onEdit, onDelete }: ExpensesTabProps) {
  return (
    <motion.div
      key="expenses"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="space-y-4"
    >
      <div className="glass-card rounded-xl p-4 overflow-visible">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 overflow-visible">
          <input
            placeholder="Search expenses..."
            value={filter.search}
            onChange={(e) => setFilter({ ...filter, search: e.target.value })}
            className="px-4 py-2.5 bg-black/30 border border-zinc-800/50 rounded-xl text-white placeholder-gray-500 focus:border-white/30 focus:outline-none transition-all text-sm"
          />
          <CustomSelect
            value={filter.category}
            onChange={(value) => setFilter({ ...filter, category: value })}
            options={[
              { value: 'all', label: 'All Categories' },
              ...categories.map((c: Category) => ({
                value: c.name,
                label: c.name,
                icon: c.icon ? <CategoryIcon iconName={c.icon} size={14} /> : undefined
              }))
            ]}
            className="text-sm"
          />
          <CustomSelect
            value={filter.dateRange}
            onChange={(value) => setFilter({ ...filter, dateRange: value })}
            options={[
              { value: 'all', label: 'All Time' },
              { value: 'today', label: 'Today' },
              { value: 'week', label: 'Last 7 Days' },
              { value: 'month', label: 'Last 30 Days' },
              { value: 'year', label: 'Last Year' }
            ]}
            className="text-sm"
          />
          <CustomSelect
            value={`${sortBy}-${sortOrder}`}
            onChange={(value) => {
              const [newSort, newOrder] = value.split('-');
              setSortBy(newSort as 'date' | 'amount' | 'category');
              setSortOrder(newOrder as 'asc' | 'desc');
            }}
            options={[
              { value: 'date-desc', label: 'Newest First' },
              { value: 'date-asc', label: 'Oldest First' },
              { value: 'amount-desc', label: 'Highest Amount' },
              { value: 'amount-asc', label: 'Lowest Amount' },
              { value: 'category-asc', label: 'Category A-Z' }
            ]}
            className="text-sm"
          />
        </div>
      </div>

      <div className="space-y-2">
        {filteredExpenses.length === 0 ? (
          <div className="glass-card rounded-xl p-16 text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-zinc-900/50 flex items-center justify-center">
              <FileText size={40} className="text-gray-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No expenses found</h3>
            <p className="text-gray-500 text-sm">Start tracking by adding your first expense!</p>
          </div>
        ) : (
          filteredExpenses.map((expense: Expense, idx: number) => {
            const cat = categories.find((c: Category) => c.name === expense.category);
            const isIncome = expense.category === 'Salary';
            
            return (
              <motion.div
                key={expense.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.02 }}
                className="expense-card rounded-xl p-4 backdrop-blur group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center" 
                         style={{ background: `${getCategoryColor(expense.category)}20` }}>
                      <CategoryIcon iconName={cat?.icon || 'Package'} size={24} className="text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold">{expense.category}</span>
                        {expense.payment_method && (
                          <span className="badge badge-info text-xs">{expense.payment_method}</span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500">
                        {expense.description || 'No description'} • {formatDate(expense.date)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className={`text-xl font-bold ${isIncome ? 'text-green-500' : 'text-red-500'}`}>
                      {isIncome ? '+' : '-'}{formatCurrency(expense.amount)}
                    </div>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onEdit(expense)}
                        className="p-2 hover:bg-zinc-800/50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => onDelete(expense.id)}
                        className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-red-500"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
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

export default ExpensesTab;
