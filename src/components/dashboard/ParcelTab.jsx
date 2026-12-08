import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = ['#9333ea', '#ff7e47', '#4ade80', '#60a5fa', '#f59e0b', '#ec4899'];
const DAY_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function ParcelTab({ bills, loading }) {
  const data = useMemo(() => {
    const parcel = bills.filter(b => b.is_parcel);
    const dineIn = bills.filter(b => !b.is_parcel);

    const sum = (arr) => arr.reduce((s, b) => s + parseFloat(b.total), 0);
    const parcelRevenue = sum(parcel);
    const dineInRevenue = sum(dineIn);
    const totalRevenue = parcelRevenue + dineInRevenue;

    const avgParcel = parcel.length > 0 ? parcelRevenue / parcel.length : 0;
    const avgDineIn = dineIn.length > 0 ? dineInRevenue / dineIn.length : 0;

    // Trend by date: parcel vs dine-in counts per day
    const byDate = {};
    bills.forEach(b => {
      if (!byDate[b.date]) byDate[b.date] = { date: b.date, parcel: 0, dineIn: 0 };
      if (b.is_parcel) byDate[b.date].parcel += 1;
      else byDate[b.date].dineIn += 1;
    });
    const trend = Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date))
      .map(d => ({ ...d, label: d.date.slice(5) })); // MM-DD

    // Peak hours for parcel orders only
    const byHour = {};
    parcel.forEach(b => {
      const h = b.hour_of_day;
      byHour[h] = (byHour[h] || 0) + 1;
    });
    const peakHours = Object.entries(byHour)
      .map(([hour, count]) => ({ hour: `${hour}:00`, count, h: parseInt(hour) }))
      .sort((a, b) => a.h - b.h);

    // Day-of-week breakdown for parcel orders
    const byDay = {};
    parcel.forEach(b => { byDay[b.day_of_week] = (byDay[b.day_of_week] || 0) + 1; });
    const dayBreakdown = DAY_ORDER.filter(d => byDay[d]).map(d => ({ day: d.slice(0, 3), count: byDay[d] }));

    // Top items within parcel orders
    const itemMap = {};
    parcel.forEach(b => {
      (b.items || []).forEach(item => {
        if (!itemMap[item.name]) itemMap[item.name] = { name: item.name, qty: 0, revenue: 0 };
        itemMap[item.name].qty += item.qty;
        itemMap[item.name].revenue += item.price * item.qty;
      });
    });
    const topItems = Object.values(itemMap).sort((a, b) => b.revenue - a.revenue).slice(0, 8);

    return {
      parcelCount: parcel.length,
      dineInCount: dineIn.length,
      parcelRevenue, dineInRevenue, totalRevenue,
      avgParcel, avgDineIn,
      parcelPct: bills.length > 0 ? Math.round((parcel.length / bills.length) * 100) : 0,
      revenuePct: totalRevenue > 0 ? Math.round((parcelRevenue / totalRevenue) * 100) : 0,
      trend, peakHours, dayBreakdown, topItems,
    };
  }, [bills]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-xl text-gray-600">Loading parcel analytics...</div>
      </div>
    );
  }

  if (bills.length === 0) {
    return <div className="text-center py-16 text-gray-400">No orders in this date range yet.</div>;
  }

  return (
    <div className="space-y-6">
      {/* Key metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon="🥡" title="Parcel Orders" value={data.parcelCount} subtitle={`${data.parcelPct}% of all orders`} color="bg-purple-500" />
        <StatCard icon="💰" title="Parcel Revenue" value={`₹${data.parcelRevenue.toFixed(0)}`} subtitle={`${data.revenuePct}% of total revenue`} color="bg-green-500" />
        <StatCard icon="📊" title="Avg Parcel Order" value={`₹${data.avgParcel.toFixed(0)}`}
          subtitle={data.avgDineIn > 0 ? (data.avgParcel >= data.avgDineIn ? `▲ vs ₹${data.avgDineIn.toFixed(0)} dine-in` : `▼ vs ₹${data.avgDineIn.toFixed(0)} dine-in`) : 'No dine-in data'}
          color="bg-blue-500" />
        <StatCard icon="🍽️" title="Dine-in Orders" value={data.dineInCount} subtitle={`${100 - data.parcelPct}% of all orders`} color="bg-orange-500" />
      </div>

      {/* Parcel vs Dine-in trend */}
      <ChartCard title="📈 Parcel vs Dine-in Orders Over Time">
        {data.trend.length <= 1 ? (
          <p className="text-sm text-gray-400 py-8 text-center">Need more than one day in range to show a trend.</p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data.trend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="parcel" name="Parcel" stroke="#9333ea" strokeWidth={2} />
              <Line type="monotone" dataKey="dineIn" name="Dine-in" stroke="#ff7e47" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </ChartCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Peak hours for parcel */}
        <ChartCard title="⏰ Peak Hours for Parcel Orders">
          {data.peakHours.length === 0 ? (
            <p className="text-sm text-gray-400 py-8 text-center">No parcel orders in this range.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={data.peakHours}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#9333ea" name="Parcel Orders" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        {/* Day-of-week breakdown */}
        <ChartCard title="📅 Parcel Orders by Day of Week">
          {data.dayBreakdown.length === 0 ? (
            <p className="text-sm text-gray-400 py-8 text-center">No parcel orders in this range.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={data.dayBreakdown} cx="50%" cy="50%" labelLine={false}
                  label={(entry) => `${entry.day}: ${entry.count}`} outerRadius={85} dataKey="count">
                  {data.dayBreakdown.map((entry, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Top parcel items */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <h3 className="text-lg font-bold text-gray-900 mb-4">🔥 Most Ordered Items (Parcel Only)</h3>
        {data.topItems.length === 0 ? (
          <p className="text-sm text-gray-400">No parcel orders in this range.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Item</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Qty (Parcel)</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Revenue (Parcel)</th>
                </tr>
              </thead>
              <tbody>
                {data.topItems.map((item, i) => (
                  <motion.tr key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                    className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">{item.name}</td>
                    <td className="py-3 px-4 text-right text-gray-700">{item.qty}</td>
                    <td className="py-3 px-4 text-right font-semibold text-green-600">₹{item.revenue.toFixed(0)}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const ChartCard = ({ title, children }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
    className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
    <h3 className="text-lg font-bold text-gray-900 mb-4">{title}</h3>
    {children}
  </motion.div>
);

const StatCard = ({ icon, title, value, subtitle, color }) => (
  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}
    className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
    <div className={`${color} w-12 h-12 rounded-lg flex items-center justify-center text-white text-2xl mb-3`}>{icon}</div>
    <p className="text-sm text-gray-600 mb-1">{title}</p>
    <p className="text-2xl font-bold text-gray-900">{value}</p>
    {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
  </motion.div>
);