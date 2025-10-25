import { useEffect, useState } from 'react';
import { Package, ShoppingCart, Users, AlertTriangle, TrendingUp, DollarSign } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface DashboardStats {
  totalProducts: number;
  lowStockProducts: number;
  totalSales: number;
  todaySales: number;
  totalRevenue: number;
  todayRevenue: number;
  activeEmployees: number;
}

interface LowStockProduct {
  id: string;
  name: string;
  stock_quantity: number;
  reorder_level: number;
  category: string;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    lowStockProducts: 0,
    totalSales: 0,
    todaySales: 0,
    totalRevenue: 0,
    todayRevenue: 0,
    activeEmployees: 0,
  });
  const [lowStockProducts, setLowStockProducts] = useState<LowStockProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const [productsRes, lowStockRes, salesRes, todaySalesRes, employeesRes] = await Promise.all([
        supabase.from('product').select('id', { count: 'exact', head: true }),
        supabase.from('product').select('*').lte('stock_quantity', 10),
        supabase.from('sale').select('total_amount'),
        supabase.from('sale').select('total_amount').gte('sale_date', today.toISOString()),
        supabase.from('employee').select('id', { count: 'exact', head: true }).eq('is_active', true),
      ]);

      const totalRevenue = salesRes.data?.reduce((sum, sale) => sum + Number(sale.total_amount), 0) || 0;
      const todayRevenue = todaySalesRes.data?.reduce((sum, sale) => sum + Number(sale.total_amount), 0) || 0;

      setStats({
        totalProducts: productsRes.count || 0,
        lowStockProducts: lowStockRes.data?.length || 0,
        totalSales: salesRes.data?.length || 0,
        todaySales: todaySalesRes.data?.length || 0,
        totalRevenue,
        todayRevenue,
        activeEmployees: employeesRes.count || 0,
      });

      setLowStockProducts(lowStockRes.data || []);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading dashboard...</div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Products',
      value: stats.totalProducts,
      icon: Package,
      color: 'bg-blue-500',
      textColor: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Low Stock Alerts',
      value: stats.lowStockProducts,
      icon: AlertTriangle,
      color: 'bg-red-500',
      textColor: 'text-red-600',
      bgColor: 'bg-red-50',
    },
    {
      title: 'Total Sales',
      value: stats.totalSales,
      icon: ShoppingCart,
      color: 'bg-green-500',
      textColor: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Active Employees',
      value: stats.activeEmployees,
      icon: Users,
      color: 'bg-purple-500',
      textColor: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome to Olegile's General Dealer Management System</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{card.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{card.value}</p>
                </div>
                <div className={`${card.bgColor} p-3 rounded-lg`}>
                  <Icon className={`h-6 w-6 ${card.textColor}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Revenue Overview</h2>
            <TrendingUp className="h-5 w-5 text-green-600" />
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Today's Revenue</span>
              <span className="text-xl font-bold text-green-600">R {stats.todayRevenue.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Total Revenue</span>
              <span className="text-xl font-bold text-gray-900">R {stats.totalRevenue.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Today's Sales Count</span>
              <span className="text-xl font-bold text-blue-600">{stats.todaySales}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Low Stock Alerts</h2>
            <AlertTriangle className="h-5 w-5 text-red-600" />
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="text-sm text-gray-600">All products are well stocked</p>
          ) : (
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {lowStockProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">{product.name}</p>
                    <p className="text-xs text-gray-600">{product.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-red-600">{product.stock_quantity} units</p>
                    <p className="text-xs text-gray-600">Reorder at: {product.reorder_level}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
