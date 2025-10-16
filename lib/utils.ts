export const formatCurrency = (amount: number, currency: string = 'INR'): string => {
  if (isNaN(amount)) return '₹0';
  
  const symbol = currency === 'INR' ? '₹' : '$';
  return symbol + Number(amount).toLocaleString('en-IN', { 
    maximumFractionDigits: 0,
    minimumFractionDigits: 0 
  });
};

export const formatCompactCurrency = (amount: number): string => {
  if (isNaN(amount)) return '₹0';
  
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)}Cr`;
  } else if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)}L`;
  } else if (amount >= 1000) {
    return `₹${(amount / 1000).toFixed(1)}K`;
  }
  
  return `₹${amount.toFixed(0)}`;
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  if (date.toDateString() === today.toDateString()) {
    return 'Today';
  } else if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday';
  }
  
  const options: Intl.DateTimeFormatOptions = { 
    day: 'numeric', 
    month: 'short', 
    year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined 
  };
  
  return date.toLocaleDateString('en-US', options);
};

export const formatRelativeDate = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
};

export const getCategoryColor = (category: string): string => {
  const colors: { [key: string]: string } = {
    'Food & Dining': '#ef4444',
    'Transportation': '#f59e0b',
    'Shopping': '#ec4899',
    'Entertainment': '#8b5cf6',
    'Bills & Utilities': '#06b6d4',
    'Healthcare': '#10b981',
    'Education': '#3b82f6',
    'Salary': '#22c55e',
    'Other': '#6b7280',
  };
  
  return colors[category] || '#6b7280';
};

export const formatPercentage = (value: number, total: number): string => {
  if (total === 0) return '0%';
  return `${((value / total) * 100).toFixed(1)}%`;
};

export const getBudgetStatus = (spent: number, budget: number): 'success' | 'warning' | 'danger' => {
  const percentage = (spent / budget) * 100;
  if (percentage >= 100) return 'danger';
  if (percentage >= 80) return 'warning';
  return 'success';
};

export const exportToCSV = <T extends Record<string, unknown>>(data: T[], filename: string) => {
  if (!data || data.length === 0) return;
  
  const headers = Object.keys(data[0]);
  const csv = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header] as unknown;
        return typeof value === 'string' && value.includes(',') 
          ? `"${value}"` 
          : value;
      }).join(',')
    )
  ].join('\n');
  
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
};

export const chartColors = {
  income: {
    background: 'rgba(34, 197, 94, 0.2)',
    border: 'rgb(34, 197, 94)',
  },
  expense: {
    background: 'rgba(239, 68, 68, 0.2)',
    border: 'rgb(239, 68, 68)',
  },
  gradient: {
    income: ['rgba(34, 197, 94, 0.4)', 'rgba(34, 197, 94, 0.0)'],
    expense: ['rgba(239, 68, 68, 0.4)', 'rgba(239, 68, 68, 0.0)'],
  },
};

export const validateAmount = (amount: string | number): boolean => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return !isNaN(num) && num > 0;
};

export const validateDate = (dateString: string): boolean => {
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date.getTime());
};

export interface BasicExpense { date: string; amount: number; category: string; [key: string]: unknown }
export const groupExpensesByDate = (expenses: BasicExpense[]): Record<string, BasicExpense[]> => {
  return expenses.reduce<Record<string, BasicExpense[]>>((groups, expense) => {
    const date = expense.date;
    if (!groups[date]) groups[date] = [];
    groups[date].push(expense);
    return groups;
  }, {});
};

export interface StatExpense { category: string; amount: number }
export const calculateStats = (expenses: StatExpense[]) => {
  const income = expenses
    .filter(e => e.category === 'Salary')
    .reduce((sum, e) => sum + Number(e.amount), 0);
  
  const expense = expenses
    .filter(e => e.category !== 'Salary')
    .reduce((sum, e) => sum + Number(e.amount), 0);
  
  const balance = income - expense;
  
  const expenseCount = expenses.filter(e => e.category !== 'Salary').length;
  const avgExpense = expenseCount > 0 
    ? expense / expenseCount 
    : 0;
  
  return {
    income,
    expense,
    balance,
    avgExpense,
    totalTransactions: expenses.length,
  };
};
