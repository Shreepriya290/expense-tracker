'use client';

import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler } from 'chart.js';
import { Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler);

interface IncomeExpenseChartProps {
  income: number;
  expense: number;
}

export function IncomeExpenseChart({ income, expense }: IncomeExpenseChartProps) {
  const data = {
    labels: ['Income', 'Expense'],
    datasets: [
      {
        data: [income || 0, expense || 0],
        backgroundColor: ['rgba(34, 197, 94, 0.2)', 'rgba(239, 68, 68, 0.2)'],
        borderColor: ['rgb(34, 197, 94)', 'rgb(239, 68, 68)'],
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: '#fff',
          padding: 12,
          font: { size: 11 },
        },
      },
      tooltip: {
        backgroundColor: '#000',
        padding: 8,
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#333',
        borderWidth: 1,
      },
    },
  };

  return <Doughnut data={data} options={options} />;
}

interface MonthlyTrendChartProps {
  transactions: Array<{
    type: 'income' | 'expense' | 'transfer';
    amount: number;
    date: string;
  }>;
}

export function MonthlyTrendChart({ transactions }: MonthlyTrendChartProps) {
  const monthlyData: Record<string, { income: number; expense: number }> = {};
  
  transactions.forEach((tx) => {
    if (!tx.date) return;
    const month = tx.date.slice(0, 7);
    if (!monthlyData[month]) {
      monthlyData[month] = { income: 0, expense: 0 };
    }
    if (tx.type === 'income') {
      monthlyData[month].income += Number(tx.amount) || 0;
    } else if (tx.type === 'expense') {
      monthlyData[month].expense += Number(tx.amount) || 0;
    }
  });

  const sortedMonths = Object.keys(monthlyData).sort();
  const incomeData = sortedMonths.map((month) => monthlyData[month].income);
  const expenseData = sortedMonths.map((month) => monthlyData[month].expense);

  const data = {
    labels: sortedMonths.map((m) => {
      const [year, month] = m.split('-');
      const date = new Date(parseInt(year), parseInt(month) - 1);
      return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    }),
    datasets: [
      {
        label: 'Income',
        data: incomeData,
        borderColor: 'rgb(34, 197, 94)',
        backgroundColor: 'rgba(34, 197, 94, 0.05)',
        tension: 0.3,
        fill: true,
        borderWidth: 1,
      },
      {
        label: 'Expense',
        data: expenseData,
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.05)',
        tension: 0.3,
        fill: true,
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: '#fff',
          padding: 12,
          font: { size: 11 },
        },
      },
      tooltip: {
        backgroundColor: '#000',
        padding: 8,
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#333',
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.03)' },
        ticks: { color: '#666', font: { size: 10 } },
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.03)' },
        ticks: { color: '#666', font: { size: 10 } },
      },
    },
  };

  return <Line data={data} options={options} />;
}
