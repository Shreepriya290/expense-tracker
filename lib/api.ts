const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: unknown;
}

export interface AuthResponse {
  user: { id: string; email: string; full_name: string; created_at: string };
  accessToken: string;
  refreshToken: string;
}

export interface ExpenseData {
  id: string;
  user_id: string;
  amount: number;
  category: string;
  description?: string;
  date: string;
  payment_method?: string;
  tags?: string[];
  created_at: string;
  updated_at: string;
}
export interface CategoryData {
  id: string;
  user_id: string;
  name: string;
  color?: string;
  icon?: string;
  created_at: string;
}
export interface BudgetData {
  id: string;
  user_id: string;
  category: string;
  amount: number;
  period: string;
  start_date: string;
  end_date: string;
  created_at: string;
}

type TokenState = { accessToken: string | null };

export function createApi(baseURL: string) {
  const state: TokenState = {
    accessToken:
      typeof window !== "undefined"
        ? localStorage.getItem("accessToken")
        : null,
  };

  const getHeaders = (isFormData = false): HeadersInit => {
    const h: Record<string, string> = {};
    if (!isFormData) h["Content-Type"] = "application/json";
    if (state.accessToken) h["Authorization"] = `Bearer ${state.accessToken}`;
    return h;
  };

  async function request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(baseURL + endpoint, {
        ...options,
        headers: { ...getHeaders(), ...options.headers },
      });
      const data = await response.json();

      if (response.status === 401 && !endpoint.includes("/auth/")) {
        const refreshToken =
          typeof window !== "undefined"
            ? localStorage.getItem("refreshToken")
            : null;
        if (refreshToken) {
          try {
            const refreshResponse = await fetch(
              baseURL + "/auth/refresh-token",
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ refreshToken }),
              }
            );
            if (refreshResponse.ok) {
              const refreshData = await refreshResponse.json();
              api.setAccessToken(refreshData.data.accessToken);
              return request<T>(endpoint, options);
            }
          } catch (_) {
            api.clearTokens();
            if (typeof window !== "undefined") window.location.href = "/";
          }
        }
      }

      if (!response.ok) throw new Error(data.message || "An error occurred");
      return data as ApiResponse<T>;
    } catch (error: unknown) {
      console.error("API Error:", error);
      throw error instanceof Error ? error : new Error("Unknown API error");
    }
  }

  const buildQuery = (params?: Record<string, unknown>) => {
    if (!params) return "";
    const qp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) qp.append(k, String(v));
    });
    const s = qp.toString();
    return s ? `?${s}` : "";
  };

  return {
    setAccessToken(token: string) {
      state.accessToken = token;
      if (typeof window !== "undefined")
        localStorage.setItem("accessToken", token);
    },
    clearTokens() {
      state.accessToken = null;
      if (typeof window !== "undefined") {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
      }
    },
    register(email: string, password: string, full_name: string) {
      return request<AuthResponse>("/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, password, full_name }),
      });
    },
    login(email: string, password: string) {
      return request<AuthResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
    },
    logout(refreshToken: string) {
      return request("/auth/logout", {
        method: "POST",
        body: JSON.stringify({ refreshToken }),
      });
    },
    createExpense(expense: {
      amount: number;
      category: string;
      description?: string;
      date: string;
      payment_method?: string;
      tags?: string[];
    }) {
      return request<{ expense: ExpenseData }>("/expenses", {
        method: "POST",
        body: JSON.stringify(expense),
      });
    },
    getExpenses(params?: {
      page?: number;
      limit?: number;
      category?: string;
      startDate?: string;
      endDate?: string;
      minAmount?: number;
      maxAmount?: number;
      search?: string;
      sortBy?: string;
      sortOrder?: "asc" | "desc";
    }) {
      return request<{
        expenses: ExpenseData[];
        pagination: { page: number; limit: number; total: number };
      }>(`/expenses${buildQuery(params)}`);
    },
    getExpenseById(id: string) {
      return request<{ expense: ExpenseData }>(`/expenses/${id}`);
    },
    updateExpense(
      id: string,
      expense: {
        amount?: number;
        category?: string;
        description?: string;
        date?: string;
        payment_method?: string;
        tags?: string[];
      }
    ) {
      return request<{ expense: ExpenseData }>(`/expenses/${id}`, {
        method: "PUT",
        body: JSON.stringify(expense),
      });
    },
    deleteExpense(id: string) {
      return request(`/expenses/${id}`, { method: "DELETE" });
    },
    getExpenseStats(params?: { startDate?: string; endDate?: string }) {
      return request(`/expenses/stats${buildQuery(params)}`);
    },
    getCategories() {
      return request<{ categories: CategoryData[] }>("/categories");
    },
    createBudget(budget: {
      category: string;
      amount: number;
      period: string;
      start_date: string;
      end_date: string;
    }) {
      return request<{ budget: BudgetData }>("/budgets", {
        method: "POST",
        body: JSON.stringify(budget),
      });
    },
    getBudgets(active?: boolean) {
      return request<{ budgets: BudgetData[] }>(
        `/budgets${active !== undefined ? `?active=${active}` : ""}`
      );
    },
    updateBudget(
      id: string,
      budget: {
        category?: string;
        amount?: number;
        period?: string;
        start_date?: string;
        end_date?: string;
      }
    ) {
      return request<{ budget: BudgetData }>(`/budgets/${id}`, {
        method: "PUT",
        body: JSON.stringify(budget),
      });
    },
    deleteBudget(id: string) {
      return request(`/budgets/${id}`, { method: "DELETE" });
    },
  };
}

export const api = createApi(API_URL);
export default api;
