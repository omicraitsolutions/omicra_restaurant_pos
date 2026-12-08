import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = ['#ff7e47', '#4ade80', '#60a5fa', '#f59e0b', '#ec4899', '#8b5cf6'];

export default function CustomerInsightsTab({ bills, loading }) {
  const [avgItemsPerBill, setAvgItemsPerBill] = useState(0);
  const [orderSizeDistribution, setOrderSizeDistribution] = useState([]);
  const [peakDays, setPeakDays] = useState([]);
  const [billValueRanges, setBillValueRanges] = useState([]);

  useEffect(() => {
    if (bills.length > 0) {
      calculateAvgItemsPerBill();
      calculateOrderSizeDistribution();
      calculatePeakDays();
      calculateBillValueRanges();
    }
  }, [bills]);

  const calculateAvgItemsPerBill = () => {
    const totalItems = bills.reduce((sum, bill) => sum + bill.items.reduce((s, item) => s + item.qty, 0), 0);
    setAvgItemsPerBill(bills.length > 0 ? (totalItems / bills.length).toFixed(1) : 0);
  };

  const calculateOrderSizeDistribution = () => {
    const ranges = [
      { range: '1-2 items', min: 1, max: 2, count: 0 },
      { range: '3-4 items', min: 3, max: 4, count: 0 },
      { range: '5-6 items', min: 5, max: 6, count: 0 },
      { range: '7-8 items', min: 7, max: 8, count: 0 },
      { range: '9+ items', min: 9, max: 999, count: 0 },
    ];
    bills.forEach(bill => {
      const totalItems = bill.items.reduce((sum, item) => sum + item.qty, 0);
      const range = ranges.find(r => totalItems >= r.min && totalItems <= r.max);
      if (range) range.count++;
    });
    setOrderSizeDistribution(ranges);
  };

  const calculatePeakDays = () => {
    const dayMap = {};
    bills.forEach(bill => {
      const day = bill.day_of_week;
      if (!dayMap[day]) dayMap[day] = { day, orders: 0, revenue: 0 };
      dayMap[day].orders += 1;
      dayMap[day].revenue += parseFloat(bill.total);
    });
    const data = Object.values(dayMap).sort((a, b) => (b.revenue !== a.revenue ? b.revenue - a.revenue : b.orders - a.orders));
    setPeakDays(data);
  };

  const calculateBillValueRanges = () => {
    const ranges = [
      { range: '₹0-100', min: 0, max: 100, count: 0 },
      { range: '₹101-200', min: 101, max: 200, count: 0 },
      { range: '₹201-300', min: 201, max: 300, count: 0 },
      { range: '₹301-500', min: 301, max: 500, count: 0 },
      { range: '₹501+', min: 501, max: 999999, count: 0 },
    ];
    bills.forEach(bill => {
      const total = parseFloat(bill.total);
      const range = ranges.find(r => total >= r.min && total <= r.max);
      if (range) range.count++;
    });
    setBillValueRanges(ranges);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-xl text-gray-600">Loading customer insights...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <MetricCard icon="📦" title="Avg Items/Bill" value={avgItemsPerBill} color="bg-blue-500" />
        <MetricCard icon="💰" title="Avg Bill Value" value={`₹${bills.length > 0 ? (bills.reduce((sum, b) => sum + parseFloat(b.total), 0) / bills.length).toFixed(0) : 0}`} color="bg-green-500" />
        <MetricCard icon="🎯" title="Most Popular Day" value={peakDays[0]?.day || 'N/A'} color="bg-orange-500" />
        <MetricCard icon="📈" title="Total Orders" value={bills.length} color="bg-purple-500" />
      </div>

      {/* Order Size Distribution */}
      <ChartCard title="📊 Order Size Distribution">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={orderSizeDistribution}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="range" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="count" fill="#ff7e47" name="Number of Orders" />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Bill Value Ranges */}
      <ChartCard title="💵 Bill Value Distribution">
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie data={billValueRanges} cx="50%" cy="50%" labelLine={false} label={(entry) => `${entry.range}: ${entry.count}`} outerRadius={100} fill="#8884d8" dataKey="count">
              {billValueRanges.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Day-wise Performance */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <h3 className="text-lg font-bold text-gray-900 mb-4">📊 Day-wise Performance</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Day</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">Orders</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">Revenue</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">Avg Bill</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">Rank</th>
              </tr>
            </thead>
            <tbody>
              {peakDays.map((day, index) => (
                <motion.tr key={index} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.1 }} className={`border-b border-gray-100 hover:bg-gray-50 ${index === 0 ? 'bg-orange-50' : ''}`}>
                  <td className="py-3 px-4 font-medium text-gray-900">{day.day}</td>
                  <td className="py-3 px-4 text-right text-gray-700">{day.orders}</td>
                  <td className="py-3 px-4 text-right font-semibold text-green-600">₹{day.revenue.toFixed(0)}</td>
                  <td className="py-3 px-4 text-right text-blue-600">₹{(day.revenue / day.orders).toFixed(0)}</td>
                  <td className="py-3 px-4 text-center">{index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Behavior Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <InsightCard title="Small Orders" subtitle="1-2 items" value={`${orderSizeDistribution[0]?.count || 0} orders`} percentage={`${((orderSizeDistribution[0]?.count || 0) / bills.length * 100).toFixed(0)}%`} color="bg-blue-100 text-blue-600" />
        <InsightCard title="Medium Orders" subtitle="3-6 items" value={`${(orderSizeDistribution[1]?.count || 0) + (orderSizeDistribution[2]?.count || 0)} orders`} percentage={`${(((orderSizeDistribution[1]?.count || 0) + (orderSizeDistribution[2]?.count || 0)) / bills.length * 100).toFixed(0)}%`} color="bg-green-100 text-green-600" />
        <InsightCard title="Large Orders" subtitle="7+ items" value={`${(orderSizeDistribution[3]?.count || 0) + (orderSizeDistribution[4]?.count || 0)} orders`} percentage={`${(((orderSizeDistribution[3]?.count || 0) + (orderSizeDistribution[4]?.count || 0)) / bills.length * 100).toFixed(0)}%`} color="bg-orange-100 text-orange-600" />
      </div>
    </div>
  );
}

const ChartCard = ({ title, children }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
    <h3 className="text-lg font-bold text-gray-900 mb-4">{title}</h3>
    {children}
  </motion.div>
);

const MetricCard = ({ icon, title, value, color }) => (
  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }} className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
    <div className={`${color} w-12 h-12 rounded-lg flex items-center justify-center text-white text-2xl mb-3`}>{icon}</div>
    <p className="text-sm text-gray-600 mb-1">{title}</p>
    <p className="text-2xl font-bold text-gray-900">{value}</p>
  </motion.div>
);

const InsightCard = ({ title, subtitle, value, percentage, color }) => (
  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }} className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
    <p className="text-sm text-gray-600 mb-1">{title}</p>
    <p className="text-xs text-gray-400 mb-3">{subtitle}</p>
    <p className="text-2xl font-bold text-gray-900 mb-2">{value}</p>
    <div className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${color}`}>{percentage}</div>
  </motion.div>
);
