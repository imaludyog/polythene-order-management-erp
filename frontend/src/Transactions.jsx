// src/Transactions.jsx
import { useEffect, useState } from "react";
import { api } from "./services/api";
import Modal from "./components/Modal";
import TransactionForm from "./components/TransactionForm";

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [filterMaterial, setFilterMaterial] = useState("");

  async function fetchMaterials() {
    try {
      const res = await api.get("/materials");
      const data = res.data?.data ?? res.data;
      setMaterials(data);
    } catch (e) {
      console.error(e);
    }
  }

  async function fetchTransactions() {
    try {
      setLoading(true);
      const res = await api.get("/material-transactions");
      const data = res.data?.data ?? res.data;
      setTransactions(Array.isArray(data) ? data : data.data ?? []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMaterials();
    fetchTransactions();
  }, []);

  function openCreate() {
    setEditing(null);
    setShowForm(true);
  }

  function openEdit(tx) {
    setEditing(tx);
    setShowForm(true);
  }

  async function handleSave(payload) {
    try {
      if (editing && editing.id) {
        await api.put(`/material-transactions/${editing.id}`, payload);
      } else {
        await api.post("/material-transactions", payload);
      }
      setShowForm(false);
      setEditing(null);
      await fetchTransactions();
      await fetchMaterials();
    } catch (e) {
      console.error(e);
      const msg = e.response?.data?.message || "Save failed";
      alert(msg);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this transaction? This will reverse its stock effect.")) return;
    try {
      await api.delete(`/material-transactions/${id}`);
      await fetchTransactions();
      await fetchMaterials();
    } catch (e) {
      console.error(e);
      alert("Delete failed");
    }
  }

  const visible = filterMaterial
    ? transactions.filter(t => String(t.material_id) === String(filterMaterial))
    : transactions;

  return (
    <div className="p-4 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-semibold">Material Transactions</h1>
          <div className="text-sm text-slate-500">Stock movement history (in / out)</div>
        </div>

        <div className="flex items-center gap-3">
          <select className="border p-2 rounded" value={filterMaterial} onChange={(e) => setFilterMaterial(e.target.value)}>
            <option value="">All materials</option>
            {materials.map(m => (
              <option key={m.id} value={m.id}>
                {m.code} — {m.name}
              </option>
            ))}
          </select>

          <button onClick={openCreate} className="bg-sky-600 text-white px-3 py-2 rounded">+ Add Transaction</button>
          <button onClick={fetchTransactions} className="px-3 py-2 border rounded">Refresh</button>
        </div>
      </div>

      <div className="bg-white rounded shadow overflow-auto">
        <table className="min-w-full text-sm border border-slate-300 border-collapse">
          <thead className="bg-slate-50">
            <tr>
              <th className="p-3 border border-slate-300">When</th>
              <th className="p-3 border border-slate-300">Material</th>
              <th className="p-3 border border-slate-300">Type</th>
              <th className="p-3 border border-slate-300">Qty</th>
              <th className="p-3 border border-slate-300">Ref</th>
              <th className="p-3 border border-slate-300">Note</th>
              <th className="p-3 border border-slate-300">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="p-6 text-center border border-slate-300">Loading...</td>
              </tr>
            ) : visible.length === 0 ? (
              <tr>
                <td colSpan="7" className="p-6 text-center border border-slate-300">No transactions</td>
              </tr>
            ) : (
              visible.map(tx => (
                <tr key={tx.id} className="border-t hover:bg-slate-50">
                  <td className="p-3 border border-slate-300">{new Date(tx.created_at).toLocaleString()}</td>
                  <td className="p-3 border border-slate-300">
                    {tx.material?.code ?? tx.material_id} — {tx.material?.name ?? ""}
                  </td>
                  <td className="p-3 border border-slate-300">
                    {tx.type === 'in' ? (
                      <span className="text-green-700 font-semibold">IN</span>
                    ) : (
                      <span className="text-red-600 font-semibold">OUT</span>
                    )}
                  </td>
                  <td className="p-3 border border-slate-300 font-mono">{tx.qty}</td>
                  <td className="p-3 border border-slate-300">
                    {tx.reference_type}
                    {tx.reference_no ? ` (${tx.reference_no})` : ""}
                  </td>
                  <td className="p-3 border border-slate-300">{tx.note}</td>
                  <td className="p-3 border border-slate-300">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(tx)} className="text-sky-600">Edit</button>
                      <button onClick={() => handleDelete(tx.id)} className="text-red-600">Delete</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <Modal title={editing ? "Edit Transaction" : "Add Transaction"} onClose={() => { setShowForm(false); setEditing(null); }}>
          <TransactionForm
            initial={editing}
            materials={materials}
            onCancel={() => { setShowForm(false); setEditing(null); }}
            onSave={handleSave}
          />
        </Modal>
      )}
    </div>
  );
}