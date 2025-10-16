'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { 
  formatCurrency, 
  formatDate, 
  formatCompactCurrency, 
  getCategoryColor,
  exportToCSV,
  calculateStats
} from '@/lib/utils';
import { CustomSelect } from './CustomSelect';
import ExpensesTab from './ExpensesTab';
import AnalyticsTab from './AnalyticsTab';
import BudgetsTab from './BudgetsTab';
import InsightsTab from './InsightsTab';
import { 
  CategoryIcon,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Lightbulb,
  Target,
  BarChart3,
  FileText,
  LogOut,
  Download,
  
} from './Icons';

interface DashboardProps {
  user: string;
  onLogout: () => void;
}

interface Expense {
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

interface Category {
  id: string;
  name: string;
  color?: string;
  icon?: string;
  type?: string;
}

interface Budget {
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

interface Stats {
  income: number;
  expense: number;
  balance: number;
  avgExpense: number;
  totalTransactions: number;
}

type NewExpensePayload = {
  amount: number;
  category: string;
  description?: string;
  date: string;
  payment_method?: string;
  tags?: string[];
};

export default function Dashboard({ user, onLogout }: DashboardProps) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [filter, setFilter] = useState({ category: 'all', search: '', dateRange: 'all' });
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [activeTab, setActiveTab] = useState<'expenses' | 'analytics' | 'budgets' | 'insights'>('expenses');
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'category'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const categoriesRes = await api.getCategories();
        if (categoriesRes.success && categoriesRes.data?.categories) {
          setCategories(categoriesRes.data.categories);
        }
        await fetchExpenses();
        await fetchBudgets();
      } catch (error) {
        console.error('Failed to initialize data:', error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const fetchExpenses = async () => {
    try {
      const response = await api.getExpenses({ limit: 1000, sortBy: 'date', sortOrder: 'desc' });
      if (response.success && response.data) {
        setExpenses(response.data.expenses);
      }
    } catch (error) {
      console.error('Failed to fetch expenses:', error);
    }
  };

  const fetchBudgets = async () => {
    try {
      const response = await api.getBudgets();
      if (response.success && response.data) {
        setBudgets(response.data.budgets);
      }
    } catch (error) {
      console.error('Failed to fetch budgets:', error);
    }
  };

  const addOrUpdateExpense = async (expenseData: NewExpensePayload) => {
    try {
      if (editingExpense) {
        await api.updateExpense(editingExpense.id, expenseData);
        toast.success('Expense updated successfully!');
      } else {
        await api.createExpense(expenseData);
        toast.success('Expense added successfully!');
      }
      await fetchExpenses();
      await fetchBudgets();
      setShowExpenseModal(false);
      setEditingExpense(null);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to save expense';
      toast.error(message);
    }
  };

  const deleteExpense = async (id: string) => {
    if (!confirm('Delete this expense?')) return;
    
    try {
      await api.deleteExpense(id);
      toast.success('Expense deleted successfully!');
      await fetchExpenses();
      await fetchBudgets();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to delete expense';
      toast.error(message);
    }
  };

  const stats = useMemo(() => calculateStats(expenses), [expenses]);

  const filteredExpenses = useMemo(() => {
    let filtered = [...expenses];

    if (filter.category !== 'all') {
      filtered = filtered.filter(e => e.category === filter.category);
    }

    if (filter.search) {
      filtered = filtered.filter(e =>
        [e.category, e.description, e.payment_method].join(' ').toLowerCase().includes(filter.search.toLowerCase())
      );
    }

    if (filter.dateRange !== 'all') {
      const now = new Date();
      const filterDate = new Date();
      
      switch (filter.dateRange) {
        case 'today':
          filterDate.setHours(0, 0, 0, 0);
          break;
        case 'week':
          filterDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          filterDate.setMonth(now.getMonth() - 1);
          break;
        case 'year':
          filterDate.setFullYear(now.getFullYear() - 1);
          break;
      }
      
      filtered = filtered.filter(e => new Date(e.date) >= filterDate);
    }

    // Sort
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'date':
          comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
          break;
        case 'amount':
          comparison = a.amount - b.amount;
          break;
        case 'category':
          comparison = a.category.localeCompare(b.category);
          break;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [expenses, filter, sortBy, sortOrder]);

  const handleExport = () => {
    const exportData = filteredExpenses.map(e => ({
      Date: e.date,
      Category: e.category,
      Amount: e.amount,
      Description: e.description || '',
      'Payment Method': e.payment_method || '',
    }));
    exportToCSV(exportData, 'expenses');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-3 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400 animate-pulse">Loading your finances...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto">
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8"
      >
        <div>
          <h1 className="text-4xl font-bold gradient-text mb-1">Monout</h1>
          <div className="flex items-center gap-3">
            <p className="text-gray-400 text-sm">{user.split('@')[0]}</p>
            <span className="badge badge-success text-xs">
              {expenses.length} transactions
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            className="px-4 py-2 btn-secondary rounded-xl text-sm flex items-center gap-2"
          >
            <Download size={18} />
            <span className="hidden md:inline">Export</span>
          </button>
          <button 
            onClick={onLogout} 
            className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors flex items-center gap-2"
          >
            <LogOut size={18} />
            <span className="hidden md:inline">Logout</span>
          </button>
        </div>
      </motion.header>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
      >
        <div className="stat-card rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm font-medium text-gray-400">Total Balance</div>
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <DollarSign size={20} />
            </div>
          </div>
          <div className="text-3xl font-bold mb-1">{formatCurrency(stats.balance)}</div>
          <div className="text-xs text-gray-500">
            {stats.balance >= 0 ? '+' : ''}{formatCompactCurrency(stats.balance)}
          </div>
        </div>

        <div className="stat-card rounded-2xl p-6 text-green-500">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm font-medium text-gray-400">Total Income</div>
            <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
              <TrendingUp size={20} />
            </div>
          </div>
          <div className="text-3xl font-bold mb-1">{formatCurrency(stats.income)}</div>
          <div className="text-xs text-gray-500">
            {expenses.filter(e => e.category === 'Salary').length} transactions
          </div>
        </div>

        <div className="stat-card rounded-2xl p-6 text-red-500">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm font-medium text-gray-400">Total Expenses</div>
            <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
              <TrendingDown size={20} />
            </div>
          </div>
          <div className="text-3xl font-bold mb-1">{formatCurrency(stats.expense)}</div>
          <div className="text-xs text-gray-500">
            Avg: {formatCurrency(stats.avgExpense || 0)}/transaction
          </div>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="flex items-center justify-between mb-6 border-b border-zinc-800/50"
      >
        <div className="flex gap-1">
          {(['expenses', 'analytics', 'budgets', 'insights'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-3 text-sm font-medium capitalize transition-all relative tab-button flex items-center gap-2 ${
                activeTab === tab ? 'text-white' : 'text-gray-500'
              }`}
            >
              {tab === 'expenses' && <FileText size={16} />}
              {tab === 'analytics' && <BarChart3 size={16} />}
              {tab === 'budgets' && <Target size={16} />}
              {tab === 'insights' && <Lightbulb size={16} />}
              {tab}
              {activeTab === tab && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-white to-transparent"
                />
              )}
            </button>
          ))}
        </div>
        <button
          onClick={() => { setEditingExpense(null); setShowExpenseModal(true); }}
          className="px-5 py-2.5 btn-primary text-sm rounded-xl font-medium flex items-center gap-2"
        >
          <span>+</span>
          <span className="hidden md:inline">Add Expense</span>
        </button>
      </motion.div>

      <AnimatePresence mode="wait">
        {activeTab === 'expenses' && (
          <ExpensesTab
            filteredExpenses={filteredExpenses}
            categories={categories}
            filter={filter}
            setFilter={setFilter}
            sortBy={sortBy}
            setSortBy={setSortBy}
            sortOrder={sortOrder}
            setSortOrder={setSortOrder}
            onEdit={(expense: Expense) => { setEditingExpense(expense); setShowExpenseModal(true); }}
            onDelete={deleteExpense}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsTab
            expenses={expenses}
            categories={categories}
            stats={stats}
          />
        )}

        {activeTab === 'budgets' && (
          <BudgetsTab
            budgets={budgets}
            categories={categories}
            onRefresh={() => { fetchBudgets(); fetchExpenses(); }}
          />
        )}

        {activeTab === 'insights' && (
          <InsightsTab
            expenses={expenses}
            budgets={budgets}
            stats={stats}
          />
        )}
      </AnimatePresence>

      {showExpenseModal && (
        <ExpenseModal
          expense={editingExpense}
          categories={categories}
          onClose={() => { setShowExpenseModal(false); setEditingExpense(null); }}
          onSave={addOrUpdateExpense}
        />
      )}
    </div>
  );
}

interface ExpenseModalProps { expense: Expense | null; categories: Category[]; onClose: () => void; onSave: (payload: NewExpensePayload) => void | Promise<void> }
function ExpenseModal({ expense, categories, onClose, onSave }: ExpenseModalProps) {
  const [formData, setFormData] = useState({
    amount: expense?.amount || '',
    category: expense?.category || '',
    description: expense?.description || '',
    date: expense?.date || new Date().toISOString().split('T')[0],
    payment_method: expense?.payment_method || 'Cash',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
  amount: parseFloat(String(formData.amount)),
      category: formData.category,
      description: formData.description,
      date: formData.date,
      payment_method: formData.payment_method,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="glass-card rounded-2xl p-6 w-full max-w-md overflow-visible">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">{expense ? 'Edit' : 'Add'} Expense</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">&times;</button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4 overflow-visible">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Amount</label>
            <input
              type="number"
              step="0.01"
              required
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              className="w-full px-4 py-3 bg-black/40 border border-zinc-800/50 rounded-xl text-white text-lg font-semibold focus:border-white/30 focus:outline-none"
              placeholder="0.00"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Category</label>
            <CustomSelect
              value={formData.category}
              onChange={(value) => setFormData({ ...formData, category: value })}
              options={[
                { value: '', label: 'Select category' },
                ...categories.map((c: Category) => ({
                  value: c.name,
                  label: c.name,
                  icon: c.icon ? <CategoryIcon iconName={c.icon} size={14} /> : undefined
                }))
              ]}
              placeholder="Select category"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Description (Optional)</label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 bg-black/40 border border-zinc-800/50 rounded-xl text-white focus:border-white/30 focus:outline-none"
              placeholder="e.g., Lunch at restaurant"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Date</label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-4 py-3 bg-black/40 border border-zinc-800/50 rounded-xl text-white focus:border-white/30 focus:outline-none"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Payment</label>
              <CustomSelect
                value={formData.payment_method}
                onChange={(value) => setFormData({ ...formData, payment_method: value })}
                options={[
                  { value: 'Cash', label: 'Cash' },
                  { value: 'Credit Card', label: 'Credit Card' },
                  { value: 'Debit Card', label: 'Debit Card' },
                  { value: 'UPI', label: 'UPI' },
                  { value: 'Bank Transfer', label: 'Bank Transfer' }
                ]}
              />
            </div>
          </div>
          
          <div className="flex gap-3 pt-4">
            <button 
              type="button" 
              onClick={onClose} 
              className="flex-1 px-4 py-3 btn-secondary rounded-xl font-medium"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="flex-1 px-4 py-3 btn-primary rounded-xl font-medium"
            >
              {expense ? 'Update' : 'Add'} Expense
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
