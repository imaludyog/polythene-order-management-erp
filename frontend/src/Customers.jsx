// frontend/src/Customers.jsx
import { useEffect, useState } from "react";
import api from "./services/api"; // adjust path if your axios helper is at ./services/api

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [meta, setMeta] = useState({}); // for pagination
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [perPage] = useState(10);

  // form state
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    id: null, code: "", name: "", company: "", email: "", phone: "", address: "", credit_limit: "", remarks: ""
  });
  const [errors, setErrors] = useState({});

  async function fetchCustomers() {
    setLoading(true);
    try {
      const res = await api.get("/customers", { params: { per_page: perPage, page, q } });
      const payload = res.data;
      // If backend used paginate() it returns data in data + meta structure
      const list = payload.data ?? payload;
      setCustomers(Array.isArray(list) ? list : []);
      // Save meta if paginated
      setMeta(payload.meta ?? {});
    } catch (err) {
      console.error(err);
      alert("Failed to load customers");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchCustomers(); }, [page, q]);

  function openCreate() {
    setForm({ id: null, code: "", name: "", company: "", email: "", phone: "", address: "", credit_limit: "", remarks: "" });
    setErrors({});
    setShowForm(true);
  }

  function openEdit(c) {
    setForm({
      id: c.id, code: c.code ?? "", name: c.name ?? "", company: c.company ?? "", email: c.email ?? "",
      phone: c.phone ?? "", address: c.address ?? "", credit_limit: c.credit_limit ?? "", remarks: c.remarks ?? ""
    });
    setErrors({});
    setShowForm(true);
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrors({});
    try {
      if (form.id) {
        const payload = { ...form }; delete payload.id;
        await api.put(`/customers/${form.id}`, payload);
        alert("Customer updated");
      } else {
        const payload = { ...form }; delete payload.id;
        await api.post("/customers", payload);
        alert("Customer created");
      }
      setShowForm(false);
      fetchCustomers();
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
      } else {
        console.error(err);
        alert("Save failed");
      }
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this customer?")) return;
    try {
      await api.delete(`/customers/${id}`);
      fetchCustomers();
      alert("Deleted");
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  }

  // simple pagination controls (if meta available)
  function prevPage() { if (meta.prev_page_url || page > 1) setPage(p => Math.max(1, p - 1)); }
  function nextPage() { if (meta.next_page_url || (meta.last_page && page < meta.last_page)) setPage(p => p + 1); }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-semibold">Customers</h1>
        <div className="flex gap-2">
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search by name, code, phone" className="border px-3 py-2 rounded" />
          <button onClick={openCreate} className="bg-sky-600 text-white px-4 py-2 rounded">+ New Customer</button>
        </div>
      </div>

      <div className="bg-white rounded shadow overflow-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="p-3 text-left">Code</th>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Company</th>
              <th className="p-3 text-left">Phone</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3 text-left">Credit Limit</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="7" className="p-6 text-center">Loading...</td></tr>
            ) : customers.length === 0 ? (
              <tr><td colSpan="7" className="p-6 text-center">No customers found</td></tr>
            ) : customers.map(c => (
              <tr key={c.id} className="border-t hover:bg-slate-50">
                <td className="p-3">{c.code}</td>
                <td className="p-3">{c.name}</td>
                <td className="p-3">{c.company}</td>
                <td className="p-3">{c.phone}</td>
                <td className="p-3">{c.email}</td>
                <td className="p-3 font-mono">{c.credit_limit}</td>
                <td className="p-3">
                  <div className="flex gap-2">
                    <button onClick={()=>openEdit(c)} className="text-sky-600">Edit</button>
                    <button onClick={()=>handleDelete(c.id)} className="text-red-600">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination controls */}
      <div className="flex items-center justify-between mt-3">
        <div className="text-sm text-slate-600">Page: {meta.current_page ?? page}</div>
        <div className="flex gap-2">
          <button onClick={prevPage} className="px-3 py-1 border rounded">Prev</button>
          <button onClick={nextPage} className="px-3 py-1 border rounded">Next</button>
        </div>
      </div>

      {/* Modal-ish form (simple inline panel) */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded p-5 w-full max-w-xl">
            <h2 className="text-lg mb-3">{form.id ? "Edit Customer" : "New Customer"}</h2>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm">Code</label>
                  <input name="code" value={form.code} onChange={handleChange} className="w-full border p-2 rounded" required />
                  {errors.code && <div className="text-red-600 text-sm mt-1">{errors.code[0]}</div>}
                </div>
                <div>
                  <label className="block text-sm">Name</label>
                  <input name="name" value={form.name} onChange={handleChange} className="w-full border p-2 rounded" required />
                  {errors.name && <div className="text-red-600 text-sm mt-1">{errors.name[0]}</div>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input name="company" value={form.company} onChange={handleChange} placeholder="Company" className="border p-2 rounded" />
                <input name="phone" value={form.phone} onChange={handleChange} placeholder="Phone" className="border p-2 rounded" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input name="email" value={form.email} onChange={handleChange} placeholder="Email" className="border p-2 rounded" />
                <input name="credit_limit" value={form.credit_limit} onChange={handleChange} placeholder="Credit limit" type="number" className="border p-2 rounded" />
              </div>

              <div>
                <label className="block text-sm">Address</label>
                <textarea name="address" value={form.address} onChange={handleChange} className="w-full border p-2 rounded"></textarea>
              </div>

              <div>
                <label className="block text-sm">Remarks</label>
                <input name="remarks" value={form.remarks} onChange={handleChange} className="w-full border p-2 rounded" />
              </div>

              <div className="flex justify-end gap-2">
                <button type="button" onClick={()=>setShowForm(false)} className="px-3 py-2 border rounded">Cancel</button>
                <button type="submit" className="px-3 py-2 bg-sky-600 text-white rounded">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
