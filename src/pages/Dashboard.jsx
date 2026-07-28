import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  IndianRupee, 
  Users, 
  ShoppingBag, 
  AlertTriangle, 
  ArrowUpRight, 
  Clock, 
  TrendingUp,
  ReceiptText
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard({ setActiveTab }) {
  const { invoices, products, customers } = useContext(AppContext);

  // --- Calculations ---
  const today = new Date().toISOString().split('T')[0];
  const thisMonth = new Date().toISOString().substring(0, 7); // YYYY-MM

  const todaySales = invoices
    .filter(inv => inv.date.startsWith(today))
    .reduce((sum, inv) => sum + inv.totalAmount, 0);

  const monthlySales = invoices
    .filter(inv => inv.date.startsWith(thisMonth))
    .reduce((sum, inv) => sum + inv.totalAmount, 0);

  const totalRevenue = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);

  const pendingPayments = customers.reduce((sum, cust) => sum + cust.balance, 0);

  const lowStockProducts = products.filter(p => p.stock <= 5);

  const recentInvoices = invoices.slice(0, 5);

  // --- Chart Data Preparation (Last 7 Days Sales) ---
  const getLast7DaysData = () => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dateLabel = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      
      const daySales = invoices
        .filter(inv => inv.date.startsWith(dateStr))
        .reduce((sum, inv) => sum + inv.totalAmount, 0);

      data.push({ name: dateLabel, Sales: Math.round(daySales) });
    }
    return data;
  };

  const chartData = getLast7DaysData();

  return (
    <div className="fade-in">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Business Dashboard</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Real-time statistics & billing tracking</p>
        </div>
      </div>

      {/* --- KPI Grid --- */}
      <div className="dashboard-grid">
        {/* KPI 1 */}
        <div className="glass-panel p-6 flex items-center justify-between">
          <div>
            <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">Today's Sales</span>
            <h3 className="text-2xl font-bold mt-1 text-slate-800 dark:text-white flex items-center">
              <IndianRupee className="w-5 h-5 text-sky-500 mr-0.5" />
              {todaySales.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </h3>
            <span className="text-emerald-500 text-xs flex items-center font-medium mt-1">
              <TrendingUp className="w-3.5 h-3.5 mr-1" /> Live tracking
            </span>
          </div>
          <div className="bg-sky-100 dark:bg-sky-900/40 p-3 rounded-2xl">
            <IndianRupee className="w-6 h-6 text-sky-500" />
          </div>
        </div>

        {/* KPI 2 */}
        <div className="glass-panel p-6 flex items-center justify-between">
          <div>
            <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">Monthly Sales</span>
            <h3 className="text-2xl font-bold mt-1 text-slate-800 dark:text-white flex items-center">
              <IndianRupee className="w-5 h-5 text-sky-500 mr-0.5" />
              {monthlySales.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </h3>
            <span className="text-slate-400 text-xs flex items-center mt-1">This month sales</span>
          </div>
          <div className="bg-sky-100 dark:bg-sky-900/40 p-3 rounded-2xl">
            <TrendingUp className="w-6 h-6 text-sky-500" />
          </div>
        </div>

        {/* KPI 3 */}
        <div className="glass-panel p-6 flex items-center justify-between">
          <div>
            <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">Outstanding Dues</span>
            <h3 className="text-2xl font-bold mt-1 text-rose-600 dark:text-rose-400 flex items-center">
              <IndianRupee className="w-5 h-5 mr-0.5" />
              {pendingPayments.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </h3>
            <span className="text-rose-400 text-xs flex items-center mt-1">To collect from customers</span>
          </div>
          <div className="bg-rose-100 dark:bg-rose-950/40 p-3 rounded-2xl">
            <Users className="w-6 h-6 text-rose-500" />
          </div>
        </div>

        {/* KPI 4 */}
        <div className="glass-panel p-6 flex items-center justify-between">
          <div>
            <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">Low Stock items</span>
            <h3 className={`text-2xl font-bold mt-1 ${lowStockProducts.length > 0 ? 'text-amber-500' : 'text-slate-800 dark:text-white'}`}>
              {lowStockProducts.length}
            </h3>
            <span className="text-slate-400 text-xs mt-1 block">Products below threshold</span>
          </div>
          <div className={`p-3 rounded-2xl ${lowStockProducts.length > 0 ? 'bg-amber-100 dark:bg-amber-950/40' : 'bg-slate-100 dark:bg-slate-800'}`}>
            <AlertTriangle className={`w-6 h-6 ${lowStockProducts.length > 0 ? 'text-amber-500' : 'text-slate-400'}`} />
          </div>
        </div>
      </div>

      {/* --- Middle Section: Sales Chart & Quick Stats --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        
        {/* Sales Chart */}
        <div className="glass-panel p-6 lg:col-span-2 flex flex-col justify-between" style={{ gridColumn: 'span 2', minHeight: '350px' }}>
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-lg font-bold text-slate-800 dark:text-white">Sales Analysis (Last 7 Days)</h4>
            <span className="text-xs bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400 py-1 px-2.5 rounded-full font-semibold">Weekly</span>
          </div>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', border: 'none', borderRadius: '12px', boxShadow: '0 8px 32px 0 rgba(0,0,0,0.1)' }}
                  labelStyle={{ fontWeight: 'bold', color: '#0F172A' }}
                />
                <Area type="monotone" dataKey="Sales" stroke="#0EA5E9" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Product / Customer Summary Cards */}
        <div className="flex flex-col gap-6">
          {/* Summary Box */}
          <div className="glass-panel p-6 flex-1 flex flex-col justify-between">
            <h4 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Inventory Overview</h4>
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="text-slate-500 dark:text-slate-400 text-sm flex items-center"><ShoppingBag className="w-4 h-4 mr-2 text-sky-500" /> Active Products</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">{products.length}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="text-slate-500 dark:text-slate-400 text-sm flex items-center"><Users className="w-4 h-4 mr-2 text-sky-500" /> Active Customers</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">{customers.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 dark:text-slate-400 text-sm flex items-center"><ReceiptText className="w-4 h-4 mr-2 text-sky-500" /> Invoices Issued</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">{invoices.length}</span>
              </div>
            </div>
            
            <button 
              onClick={() => setActiveTab('billing')}
              className="btn-primary mt-6 justify-center w-full"
            >
              Create New Invoice <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          {/* Low Stock Panel */}
          {lowStockProducts.length > 0 && (
            <div className="glass-panel p-6 border-l-4 border-l-amber-500 bg-amber-50/50 dark:bg-amber-950/20">
              <h4 className="text-md font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" /> Low Stock Alerts
              </h4>
              <div className="max-h-24 overflow-y-auto pr-1 flex flex-col gap-2">
                {lowStockProducts.map(p => (
                  <div key={p.id} className="flex justify-between items-center text-xs">
                    <span className="text-slate-600 dark:text-slate-400 truncate w-36">{p.name}</span>
                    <span className="font-bold text-amber-600 dark:text-amber-400">{p.stock} {p.unit} remaining</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* --- Recent Invoices --- */}
      <div className="glass-panel p-6">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-lg font-bold text-slate-800 dark:text-white">Recent Transactions</h4>
          <button 
            onClick={() => setActiveTab('history')} 
            className="text-xs text-sky-600 dark:text-sky-400 font-semibold hover:underline"
          >
            View All Invoices
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600 dark:text-slate-400">
            <thead>
              <tr className="text-slate-400 text-xs border-b border-slate-100 dark:border-slate-800">
                <th className="pb-3">Invoice No</th>
                <th className="pb-3">Date</th>
                <th className="pb-3">Customer</th>
                <th className="pb-3">Payment Mode</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {recentInvoices.map((inv) => (
                <tr key={inv.id} className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition">
                  <td className="py-3 font-semibold text-slate-800 dark:text-slate-200">{inv.invoiceNumber}</td>
                  <td className="py-3 flex items-center text-xs text-slate-400">
                    <Clock className="w-3.5 h-3.5 mr-1" />
                    {new Date(inv.date).toLocaleDateString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="py-3 font-medium text-slate-700 dark:text-slate-300">{inv.customerName}</td>
                  <td className="py-3"><span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">{inv.paymentMode}</span></td>
                  <td className="py-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      inv.paymentStatus === 'Paid' ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400' : 'bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400'
                    }`}>
                      {inv.paymentStatus}
                    </span>
                  </td>
                  <td className="py-3 text-right font-bold text-slate-800 dark:text-white">₹{inv.totalAmount.toFixed(2)}</td>
                </tr>
              ))}
              {recentInvoices.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-slate-400">No transactions recorded yet. Click "Create New Invoice" to start billing!</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
