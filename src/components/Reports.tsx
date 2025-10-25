import { useEffect, useState } from 'react';
import { Download, Calendar, TrendingUp, Package, ShoppingCart } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface SaleReport {
  id: string;
  sale_number: string;
  customer_name: string | null;
  customer_phone: string | null;
  total_amount: number;
  payment_method: string;
  sale_date: string;
  employee_name?: string;
  items?: SaleDetailReport[];
}

interface SaleDetailReport {
  product_name: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

interface ProductReport {
  name: string;
  category: string;
  stock_quantity: number;
  price: number;
  total_value: number;
}

export default function Reports() {
  const [reportType, setReportType] = useState<'daily' | 'inventory' | 'sales'>('daily');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [salesReport, setSalesReport] = useState<SaleReport[]>([]);
  const [inventoryReport, setInventoryReport] = useState<ProductReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalSales: 0,
    totalRevenue: 0,
    averageSale: 0,
    totalProducts: 0,
    inventoryValue: 0,
  });

  useEffect(() => {
    if (reportType === 'daily') {
      loadDailySalesReport();
    } else if (reportType === 'inventory') {
      loadInventoryReport();
    } else if (reportType === 'sales') {
      loadSalesReport();
    }
  }, [reportType, startDate, endDate]);

  const loadDailySalesReport = async () => {
    setLoading(true);
    try {
      const startDateTime = new Date(startDate);
      startDateTime.setHours(0, 0, 0, 0);

      const endDateTime = new Date(startDate);
      endDateTime.setHours(23, 59, 59, 999);

      const { data: sales, error } = await supabase
        .from('sale')
        .select(`
          *,
          employee:employee_id (full_name)
        `)
        .gte('sale_date', startDateTime.toISOString())
        .lte('sale_date', endDateTime.toISOString())
        .order('sale_date', { ascending: false });

      if (error) throw error;

      const salesWithDetails = await Promise.all(
        (sales || []).map(async (sale) => {
          const { data: details } = await supabase
            .from('sale_details')
            .select('product_name, quantity, unit_price, subtotal')
            .eq('sale_id', sale.id);

          return {
            ...sale,
            employee_name: sale.employee?.full_name,
            items: details || [],
          };
        })
      );

      setSalesReport(salesWithDetails);

      const totalRevenue = salesWithDetails.reduce((sum, sale) => sum + Number(sale.total_amount), 0);
      setStats({
        totalSales: salesWithDetails.length,
        totalRevenue,
        averageSale: salesWithDetails.length > 0 ? totalRevenue / salesWithDetails.length : 0,
        totalProducts: 0,
        inventoryValue: 0,
      });
    } catch (error) {
      console.error('Error loading daily sales report:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSalesReport = async () => {
    setLoading(true);
    try {
      const startDateTime = new Date(startDate);
      startDateTime.setHours(0, 0, 0, 0);

      const endDateTime = new Date(endDate);
      endDateTime.setHours(23, 59, 59, 999);

      const { data: sales, error } = await supabase
        .from('sale')
        .select(`
          *,
          employee:employee_id (full_name)
        `)
        .gte('sale_date', startDateTime.toISOString())
        .lte('sale_date', endDateTime.toISOString())
        .order('sale_date', { ascending: false });

      if (error) throw error;

      const salesWithDetails = await Promise.all(
        (sales || []).map(async (sale) => {
          const { data: details } = await supabase
            .from('sale_details')
            .select('product_name, quantity, unit_price, subtotal')
            .eq('sale_id', sale.id);

          return {
            ...sale,
            employee_name: sale.employee?.full_name,
            items: details || [],
          };
        })
      );

      setSalesReport(salesWithDetails);

      const totalRevenue = salesWithDetails.reduce((sum, sale) => sum + Number(sale.total_amount), 0);
      setStats({
        totalSales: salesWithDetails.length,
        totalRevenue,
        averageSale: salesWithDetails.length > 0 ? totalRevenue / salesWithDetails.length : 0,
        totalProducts: 0,
        inventoryValue: 0,
      });
    } catch (error) {
      console.error('Error loading sales report:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadInventoryReport = async () => {
    setLoading(true);
    try {
      const { data: products, error } = await supabase
        .from('product')
        .select('name, category, stock_quantity, price, cost')
        .order('category', { ascending: true });

      if (error) throw error;

      const inventory = (products || []).map((product) => ({
        name: product.name,
        category: product.category,
        stock_quantity: product.stock_quantity,
        price: product.price,
        total_value: product.stock_quantity * product.cost,
      }));

      setInventoryReport(inventory);

      const totalValue = inventory.reduce((sum, item) => sum + item.total_value, 0);
      setStats({
        totalSales: 0,
        totalRevenue: 0,
        averageSale: 0,
        totalProducts: inventory.length,
        inventoryValue: totalValue,
      });
    } catch (error) {
      console.error('Error loading inventory report:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    let csvContent = '';
    let filename = '';

    if (reportType === 'daily' || reportType === 'sales') {
      filename = `sales_report_${startDate}_to_${endDate}.csv`;
      csvContent = 'Sale Number,Date,Time,Customer Name,Customer Phone,Employee,Payment Method,Total Amount\n';

      salesReport.forEach((sale) => {
        const saleDate = new Date(sale.sale_date);
        const date = saleDate.toLocaleDateString();
        const time = saleDate.toLocaleTimeString();
        csvContent += `"${sale.sale_number}","${date}","${time}","${sale.customer_name || 'Walk-in'}","${sale.customer_phone || '-'}","${sale.employee_name || '-'}","${sale.payment_method}","${sale.total_amount}"\n`;

        if (sale.items && sale.items.length > 0) {
          csvContent += ',Product Name,Quantity,Unit Price,Subtotal\n';
          sale.items.forEach((item) => {
            csvContent += `,"${item.product_name}","${item.quantity}","${item.unit_price}","${item.subtotal}"\n`;
          });
          csvContent += '\n';
        }
      });

      csvContent += `\nSummary\n`;
      csvContent += `Total Sales,${stats.totalSales}\n`;
      csvContent += `Total Revenue,R ${stats.totalRevenue.toFixed(2)}\n`;
      csvContent += `Average Sale,R ${stats.averageSale.toFixed(2)}\n`;
    } else if (reportType === 'inventory') {
      filename = `inventory_report_${new Date().toISOString().split('T')[0]}.csv`;
      csvContent = 'Product Name,Category,Stock Quantity,Price,Total Value\n';

      inventoryReport.forEach((item) => {
        csvContent += `"${item.name}","${item.category}","${item.stock_quantity}","P ${item.price.toFixed(2)}","P ${item.total_value.toFixed(2)}"\n`;
      });

      csvContent += `\nSummary\n`;
      csvContent += `Total Products,${stats.totalProducts}\n`;
      csvContent += `Total Inventory Value,R ${stats.inventoryValue.toFixed(2)}\n`;
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <button
          onClick={exportToCSV}
          className="flex items-center bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
        >
          <Download className="h-5 w-5 mr-2" />
          Export to CSV
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <button
            onClick={() => setReportType('daily')}
            className={`p-4 rounded-lg border-2 transition-all ${
              reportType === 'daily'
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <Calendar className="h-6 w-6 mb-2 text-blue-600" />
            <h3 className="font-semibold text-gray-900">Daily Sales Report</h3>
            <p className="text-sm text-gray-600">View today's sales activity</p>
          </button>

          <button
            onClick={() => setReportType('sales')}
            className={`p-4 rounded-lg border-2 transition-all ${
              reportType === 'sales'
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <ShoppingCart className="h-6 w-6 mb-2 text-green-600" />
            <h3 className="font-semibold text-gray-900">Sales Report</h3>
            <p className="text-sm text-gray-600">Sales over date range</p>
          </button>

          <button
            onClick={() => setReportType('inventory')}
            className={`p-4 rounded-lg border-2 transition-all ${
              reportType === 'inventory'
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <Package className="h-6 w-6 mb-2 text-orange-600" />
            <h3 className="font-semibold text-gray-900">Inventory Report</h3>
            <p className="text-sm text-gray-600">Current stock levels</p>
          </button>
        </div>

        {(reportType === 'daily' || reportType === 'sales') && (
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {reportType === 'daily' ? 'Date' : 'Start Date'}
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            {reportType === 'sales' && (
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            )}
          </div>
        )}

        {loading ? (
          <div className="text-center py-8 text-gray-600">Loading report...</div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {(reportType === 'daily' || reportType === 'sales') && (
                <>
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <p className="text-sm text-blue-600 font-medium">Total Sales</p>
                    <p className="text-2xl font-bold text-blue-900">{stats.totalSales}</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <p className="text-sm text-green-600 font-medium">Total Revenue</p>
                    <p className="text-2xl font-bold text-green-900">R {stats.totalRevenue.toFixed(2)}</p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                    <p className="text-sm text-purple-600 font-medium">Average Sale</p>
                    <p className="text-2xl font-bold text-purple-900">R{stats.averageSale.toFixed(2)}</p>
                  </div>
                </>
              )}
              {reportType === 'inventory' && (
                <>
                  <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                    <p className="text-sm text-orange-600 font-medium">Total Products</p>
                    <p className="text-2xl font-bold text-orange-900">{stats.totalProducts}</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <p className="text-sm text-green-600 font-medium">Inventory Value</p>
                    <p className="text-2xl font-bold text-green-900">R {stats.inventoryValue.toFixed(2)}</p>
                  </div>
                </>
              )}
            </div>

            {(reportType === 'daily' || reportType === 'sales') && (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sale #</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date & Time</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {salesReport.map((sale) => (
                      <tr key={sale.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{sale.sale_number}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {new Date(sale.sale_date).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {sale.customer_name || 'Walk-in'}
                          {sale.customer_phone && <div className="text-xs text-gray-500">{sale.customer_phone}</div>}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{sale.employee_name || '-'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{sale.payment_method}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                          R {sale.total_amount.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {reportType === 'inventory' && (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Value</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {inventoryReport.map((item, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{item.category}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.stock_quantity}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">R {item.price.toFixed(2)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                          R {item.total_value.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
