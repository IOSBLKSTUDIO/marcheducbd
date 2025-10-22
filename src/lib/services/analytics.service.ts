import { db } from '@/lib/firebase';
import {
  collection,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
  limit,
} from 'firebase/firestore';
import { getAllOrders } from './orders.service';
import { getAllProducts } from './products.service';
import { getAllUsers } from './users.service';

// ========== TYPES ==========

export interface SalesStats {
  totalRevenue: number; // Chiffre d'affaires total
  totalOrders: number; // Nombre de commandes
  averageOrderValue: number; // Panier moyen
  totalProducts: number; // Nombre de produits vendus
}

export interface PeriodComparison {
  current: SalesStats;
  previous: SalesStats;
  growth: {
    revenue: number; // % de croissance du CA
    orders: number; // % de croissance des commandes
    averageOrder: number; // % de croissance du panier moyen
  };
}

export interface TopProduct {
  id: string;
  name: string;
  revenue: number;
  quantity: number;
  orders: number;
}

export interface TopCategory {
  category: string;
  revenue: number;
  quantity: number;
  orders: number;
}

export interface RevenueByDay {
  date: string; // Format: YYYY-MM-DD
  revenue: number;
  orders: number;
}

export interface CustomerStats {
  totalCustomers: number;
  newCustomers: number; // Sur la période
  returningCustomers: number;
  averageLifetimeValue: number;
}

export interface OrderStatusBreakdown {
  pending: number;
  processing: number;
  shipped: number;
  delivered: number;
  cancelled: number;
}

export interface AnalyticsDashboard {
  sales: SalesStats;
  comparison: PeriodComparison | null;
  topProducts: TopProduct[];
  topCategories: TopCategory[];
  revenueByDay: RevenueByDay[];
  customers: CustomerStats;
  orderStatus: OrderStatusBreakdown;
  lowStockProducts: Array<{ id: string; name: string; stock: number }>;
}

// ========== PÉRIODE ==========

export function getDateRange(period: 'today' | 'week' | 'month' | 'year' | 'all'): {
  start: Date;
  end: Date;
} {
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
  let start: Date;

  switch (period) {
    case 'today':
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
      break;
    case 'week':
      start = new Date(now);
      start.setDate(now.getDate() - 7);
      start.setHours(0, 0, 0, 0);
      break;
    case 'month':
      start = new Date(now);
      start.setDate(now.getDate() - 30);
      start.setHours(0, 0, 0, 0);
      break;
    case 'year':
      start = new Date(now);
      start.setFullYear(now.getFullYear() - 1);
      start.setHours(0, 0, 0, 0);
      break;
    case 'all':
    default:
      start = new Date(2020, 0, 1); // Début arbitraire
      break;
  }

  return { start, end };
}

// ========== STATISTIQUES VENTES ==========

export async function getSalesStats(
  startDate?: Date,
  endDate?: Date
): Promise<SalesStats> {
  const orders = await getAllOrders();

  // Filtrer par date si spécifié
  let filteredOrders = orders;
  if (startDate || endDate) {
    filteredOrders = orders.filter((order) => {
      const orderDate = order.createdAt instanceof Date ? order.createdAt : order.createdAt.toDate();
      if (startDate && orderDate < startDate) return false;
      if (endDate && orderDate > endDate) return false;
      return true;
    });
  }

  // Exclure les commandes annulées
  const validOrders = filteredOrders.filter((o) => o.status !== 'cancelled');

  const totalRevenue = validOrders.reduce((sum, order) => sum + order.total, 0);
  const totalOrders = validOrders.length;
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  // Compter le nombre total de produits vendus
  const totalProducts = validOrders.reduce((sum, order) => {
    return sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0);
  }, 0);

  return {
    totalRevenue,
    totalOrders,
    averageOrderValue,
    totalProducts,
  };
}

export async function getPeriodComparison(
  period: 'week' | 'month' | 'year'
): Promise<PeriodComparison> {
  const now = new Date();
  let currentStart: Date, currentEnd: Date, previousStart: Date, previousEnd: Date;

  switch (period) {
    case 'week':
      currentEnd = now;
      currentStart = new Date(now);
      currentStart.setDate(now.getDate() - 7);

      previousEnd = new Date(currentStart);
      previousStart = new Date(previousEnd);
      previousStart.setDate(previousEnd.getDate() - 7);
      break;

    case 'month':
      currentEnd = now;
      currentStart = new Date(now);
      currentStart.setDate(now.getDate() - 30);

      previousEnd = new Date(currentStart);
      previousStart = new Date(previousEnd);
      previousStart.setDate(previousEnd.getDate() - 30);
      break;

    case 'year':
      currentEnd = now;
      currentStart = new Date(now);
      currentStart.setFullYear(now.getFullYear() - 1);

      previousEnd = new Date(currentStart);
      previousStart = new Date(previousEnd);
      previousStart.setFullYear(previousEnd.getFullYear() - 1);
      break;

    default:
      throw new Error('Invalid period');
  }

  const current = await getSalesStats(currentStart, currentEnd);
  const previous = await getSalesStats(previousStart, previousEnd);

  const calculateGrowth = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  };

  return {
    current,
    previous,
    growth: {
      revenue: calculateGrowth(current.totalRevenue, previous.totalRevenue),
      orders: calculateGrowth(current.totalOrders, previous.totalOrders),
      averageOrder: calculateGrowth(current.averageOrderValue, previous.averageOrderValue),
    },
  };
}

// ========== PRODUITS ET CATÉGORIES ==========

export async function getTopProducts(
  limit_count: number = 10,
  startDate?: Date,
  endDate?: Date
): Promise<TopProduct[]> {
  const orders = await getAllOrders();
  const products = await getAllProducts();

  // Filtrer par date
  let filteredOrders = orders.filter((o) => o.status !== 'cancelled');
  if (startDate || endDate) {
    filteredOrders = filteredOrders.filter((order) => {
      const orderDate = order.createdAt instanceof Date ? order.createdAt : order.createdAt.toDate();
      if (startDate && orderDate < startDate) return false;
      if (endDate && orderDate > endDate) return false;
      return true;
    });
  }

  // Agréger les données par produit
  const productStats = new Map<string, { revenue: number; quantity: number; orders: number }>();

  filteredOrders.forEach((order) => {
    order.items.forEach((item) => {
      const current = productStats.get(item.product.id) || { revenue: 0, quantity: 0, orders: 0 };
      productStats.set(item.product.id, {
        revenue: current.revenue + item.product.price * item.quantity,
        quantity: current.quantity + item.quantity,
        orders: current.orders + 1,
      });
    });
  });

  // Convertir en tableau et trier par revenu
  const topProducts: TopProduct[] = Array.from(productStats.entries())
    .map(([id, stats]) => {
      const product = products.find((p) => p.id === id);
      return {
        id,
        name: product?.name || 'Produit inconnu',
        ...stats,
      };
    })
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit_count);

  return topProducts;
}

export async function getTopCategories(
  limit_count: number = 10,
  startDate?: Date,
  endDate?: Date
): Promise<TopCategory[]> {
  const orders = await getAllOrders();

  // Filtrer par date
  let filteredOrders = orders.filter((o) => o.status !== 'cancelled');
  if (startDate || endDate) {
    filteredOrders = filteredOrders.filter((order) => {
      const orderDate = order.createdAt instanceof Date ? order.createdAt : order.createdAt.toDate();
      if (startDate && orderDate < startDate) return false;
      if (endDate && orderDate > endDate) return false;
      return true;
    });
  }

  // Agréger par catégorie
  const categoryStats = new Map<string, { revenue: number; quantity: number; orders: number }>();

  filteredOrders.forEach((order) => {
    order.items.forEach((item) => {
      const category = item.product.category;
      const current = categoryStats.get(category) || { revenue: 0, quantity: 0, orders: 0 };
      categoryStats.set(category, {
        revenue: current.revenue + item.product.price * item.quantity,
        quantity: current.quantity + item.quantity,
        orders: current.orders + 1,
      });
    });
  });

  // Convertir et trier
  const topCategories: TopCategory[] = Array.from(categoryStats.entries())
    .map(([category, stats]) => ({
      category,
      ...stats,
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit_count);

  return topCategories;
}

// ========== GRAPHIQUES ==========

export async function getRevenueByDay(
  days: number = 30
): Promise<RevenueByDay[]> {
  const orders = await getAllOrders();
  const now = new Date();
  const startDate = new Date(now);
  startDate.setDate(now.getDate() - days);

  // Filtrer les commandes valides
  const validOrders = orders.filter(
    (o) => o.status !== 'cancelled' &&
    (o.createdAt instanceof Date ? o.createdAt : o.createdAt.toDate()) >= startDate
  );

  // Créer un map pour chaque jour
  const revenueByDay = new Map<string, { revenue: number; orders: number }>();

  // Initialiser tous les jours avec 0
  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];
    revenueByDay.set(dateStr, { revenue: 0, orders: 0 });
  }

  // Agréger les données
  validOrders.forEach((order) => {
    const orderDate = order.createdAt instanceof Date ? order.createdAt : order.createdAt.toDate();
    const dateStr = orderDate.toISOString().split('T')[0];
    const current = revenueByDay.get(dateStr) || { revenue: 0, orders: 0 };
    revenueByDay.set(dateStr, {
      revenue: current.revenue + order.total,
      orders: current.orders + 1,
    });
  });

  // Convertir en tableau trié
  return Array.from(revenueByDay.entries())
    .map(([date, stats]) => ({
      date,
      ...stats,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

// ========== CLIENTS ==========

export async function getCustomerStats(
  startDate?: Date,
  endDate?: Date
): Promise<CustomerStats> {
  const users = await getAllUsers();
  const orders = await getAllOrders();

  // Total clients
  const totalCustomers = users.filter((u) => u.role === 'customer').length;

  // Nouveaux clients sur la période
  let newCustomers = 0;
  if (startDate || endDate) {
    newCustomers = users.filter((user) => {
      if (user.role !== 'customer') return false;
      const userDate = user.createdAt instanceof Date ? user.createdAt : user.createdAt;
      if (startDate && userDate < startDate) return false;
      if (endDate && userDate > endDate) return false;
      return true;
    }).length;
  }

  // Clients récurrents (>1 commande)
  const ordersByUser = new Map<string, number>();
  orders.forEach((order) => {
    if (order.userId) {
      ordersByUser.set(order.userId, (ordersByUser.get(order.userId) || 0) + 1);
    }
  });
  const returningCustomers = Array.from(ordersByUser.values()).filter((count) => count > 1).length;

  // Valeur moyenne par client
  const validOrders = orders.filter((o) => o.status !== 'cancelled');
  const totalRevenue = validOrders.reduce((sum, order) => sum + order.total, 0);
  const averageLifetimeValue = totalCustomers > 0 ? totalRevenue / totalCustomers : 0;

  return {
    totalCustomers,
    newCustomers,
    returningCustomers,
    averageLifetimeValue,
  };
}

// ========== COMMANDES ==========

export async function getOrderStatusBreakdown(): Promise<OrderStatusBreakdown> {
  const orders = await getAllOrders();

  return {
    pending: orders.filter((o) => o.status === 'pending').length,
    processing: orders.filter((o) => o.status === 'processing').length,
    shipped: orders.filter((o) => o.status === 'shipped').length,
    delivered: orders.filter((o) => o.status === 'delivered').length,
    cancelled: orders.filter((o) => o.status === 'cancelled').length,
  };
}

// ========== STOCK ==========

export async function getLowStockProducts(
  threshold: number = 10
): Promise<Array<{ id: string; name: string; stock: number }>> {
  const products = await getAllProducts();

  return products
    .filter((p) => p.stock <= threshold)
    .map((p) => ({
      id: p.id,
      name: p.name,
      stock: p.stock,
    }))
    .sort((a, b) => a.stock - b.stock);
}

// ========== TABLEAU DE BORD COMPLET ==========

export async function getAnalyticsDashboard(
  period: 'week' | 'month' | 'year' = 'month'
): Promise<AnalyticsDashboard> {
  const { start, end } = getDateRange(period);

  const [
    sales,
    comparison,
    topProducts,
    topCategories,
    revenueByDay,
    customers,
    orderStatus,
    lowStockProducts,
  ] = await Promise.all([
    getSalesStats(start, end),
    getPeriodComparison(period),
    getTopProducts(10, start, end),
    getTopCategories(5, start, end),
    getRevenueByDay(period === 'week' ? 7 : period === 'month' ? 30 : 365),
    getCustomerStats(start, end),
    getOrderStatusBreakdown(),
    getLowStockProducts(10),
  ]);

  return {
    sales,
    comparison,
    topProducts,
    topCategories,
    revenueByDay,
    customers,
    orderStatus,
    lowStockProducts,
  };
}
