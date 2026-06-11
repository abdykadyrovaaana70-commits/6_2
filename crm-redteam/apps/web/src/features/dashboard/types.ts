export type Dashboard = {
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  todayIncome: number;
  monthIncome: number;
  orderCount: number;
  orderStatuses: { status: string; _count: number }[];
  brandProfit: { name: string; profit: number }[];
  employeeKpi: { name: string; value: number }[];
  notifications: { id: string; title: string; level: string }[];
  latestOrders: { id: string; title: string; status: string; totalAmount: string; client: { name: string }; employee: { name: string } }[];
};
