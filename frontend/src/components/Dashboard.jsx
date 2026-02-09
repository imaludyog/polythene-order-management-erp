import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  LineChart, Line, Legend
} from "recharts";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch("http://127.0.0.1:8000/api/dashboard", {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch dashboard");
        return res.json();
      })
      .then(setData)
      .catch((err) => {
        console.error(err);
        setError(err.message);
      });
  }, []);

  if (error) return <p className="p-4 text-red-600">Error: {error}</p>;
  if (!data) return <p className="p-4 text-gray-600">Loading dashboard...</p>;

  const groupedData = {};
  data.transactions_chart?.forEach((t) => {
    if (!groupedData[t.date]) groupedData[t.date] = { date: t.date, in: 0, out: 0 };
    groupedData[t.date][t.type] = t.total;
  });
  const transactionChartData = Object.values(groupedData);

  return (
    <div className="p-6 space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white shadow p-4 rounded">
          <h2 className="text-lg font-semibold">Total Materials</h2>
          <p className="text-3xl font-bold text-sky-600">{data.total_materials}</p>
        </div>
        <div className="bg-white shadow p-4 rounded">
          <h2 className="text-lg font-semibold">Low Stock Alerts</h2>
          <p className="text-3xl font-bold text-red-600">{data.low_stock.length}</p>
        </div>
        <div className="bg-white shadow p-4 rounded">
          <h2 className="text-lg font-semibold">Recent Transactions</h2>
          <p className="text-3xl font-bold text-green-600">{data.recent_transactions.length}</p>
        </div>
      </div>

      {/* Stock Levels Chart */}
      <div className="bg-white shadow p-4 rounded">
        <h2 className="text-xl font-semibold mb-4">📊 Stock Levels by Material</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data.stock_chart}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="current_qty" fill="#0d6efd" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Transactions Over Time Chart */}
      <div className="bg-white shadow p-4 rounded">
        <h2 className="text-xl font-semibold mb-4">📈 Transactions Over Time</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={transactionChartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="in" stroke="#28a745" name="Stock In" />
            <Line type="monotone" dataKey="out" stroke="#dc3545" name="Stock Out" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Low Stock Table */}
      <div className="bg-white shadow p-4 rounded">
        <h2 className="text-xl font-semibold mb-2">Low Stock Materials</h2>
        {data.low_stock.length === 0 ? (
          <p className="text-gray-500">No materials are below min qty.</p>
        ) : (
          <table className="w-full border text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-2 border">Code</th>
                <th className="p-2 border">Name</th>
                <th className="p-2 border">Qty</th>
                <th className="p-2 border">Min Qty</th>
              </tr>
            </thead>
            <tbody>
              {data.low_stock.map((m) => (
                <tr key={m.id} className="hover:bg-gray-50 transition">
                  <td className="p-2 border">{m.code}</td>
                  <td className="p-2 border">{m.name}</td>
                  <td className="p-2 border">{m.current_qty}</td>
                  <td className="p-2 border">{m.min_qty}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Recent Transactions Table */}
      <div className="bg-white shadow p-4 rounded">
        <h2 className="text-xl font-semibold mb-2">Recent Transactions</h2>
        <table className="w-full border text-sm">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="p-2 border">Date</th>
              <th className="p-2 border">Material</th>
              <th className="p-2 border">Type</th>
              <th className="p-2 border">Qty</th>
            </tr>
          </thead>
          <tbody>
            {data.recent_transactions.map((t) => (
              <tr key={t.id} className="hover:bg-gray-50 transition">
                <td className="p-2 border">{new Date(t.created_at).toLocaleDateString()}</td>
                <td className="p-2 border">{t.material?.name}</td>
                <td className="p-2 border">
                  <span className={`px-2 py-1 rounded text-white text-xs font-medium ${t.type === "in" ? "bg-green-600" : "bg-red-600"}`}>
                    {t.type}
                  </span>
                </td>
                <td className="p-2 border">{t.qty}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}