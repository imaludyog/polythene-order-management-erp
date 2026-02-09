import { useState, useEffect, useContext } from "react";
import { AuthContext } from "./AuthProvider";
import api from "./services/api";

export default function Materials() {
  const { user } = useContext(AuthContext);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ id: null, name: "", code: "", unit: "", opening_stock: "", remarks: "" });
  const [adjustForm, setAdjustForm] = useState({ id: null, qty: "", note: "" });

  // Fetch materials (public route - works without login)
  useEffect(() => {
    setLoading(true);
    api.get("/materials")
      .then((response) => {
        const data = response.data;
        setMaterials(data.data || data);
        setError("");
      })
      .catch((error) => {
        console.error('Fetch error:', error);
        setError("Failed to load materials");
        setMaterials([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const resetForm = () => setForm({ id: null, name: "", code: "", unit: "", opening_stock: "", remarks: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      setError("Please login to add or edit materials");
      return;
    }

    setError("");
    setLoading(true);

    try {
      let response;
      if (form.id) {
        // Update existing material
        response = await api.put(`/materials/${form.id}`, form);
      } else {
        // Create new material
        response = await api.post("/materials", form);
      }

      const saved = response.data;

      if (form.id) {
        setMaterials((prev) => prev.map((m) => (m.id === saved.id ? saved : m)));
      } else {
        setMaterials((prev) => [...prev, saved]);
      }
      resetForm();
    } catch (error) {
      console.error('Submit error:', error);
      setError(error.response?.data?.message || "Failed to save material");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure?")) return;
    
    if (!user) {
      setError("Please login to delete materials");
      return;
    }

    setLoading(true);
    try {
      await api.delete(`/materials/${id}`);
      setMaterials((prev) => prev.filter((m) => m.id !== id));
    } catch (error) {
      console.error('Delete error:', error);
      setError(error.response?.data?.message || "Failed to delete material");
    } finally {
      setLoading(false);
    }
  };

  const handleAdjust = async (e) => {
    e.preventDefault();
    
    if (!user) {
      setError("Please login to adjust stock");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await api.post(`/materials/${adjustForm.id}/adjust`, adjustForm);
      const updated = response.data;
      
      setMaterials((prev) =>
        prev.map((m) => (m.id === updated.id ? updated : m))
      );
      setAdjustForm({ id: null, qty: "", note: "" });
    } catch (error) {
      console.error('Adjust error:', error);
      setError(error.response?.data?.message || "Failed to adjust stock");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Materials</h2>

      {/* Authentication Warning */}
      {!user && (
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
          ⚠️ <strong>View Only Mode:</strong> Please login to add, edit, or delete materials.
        </div>
      )}

      {user && user.role !== 'admin' && (
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
          ⚠️ <strong>Limited Access:</strong> Admin role required to modify materials.
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          ❌ {error}
        </div>
      )}

      {/* Form Card - Only show for admin users */}
      {user?.role === 'admin' && (
        <div className="bg-white p-6 rounded-lg shadow">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              placeholder="Code"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              className="border border-gray-300 p-2 rounded w-full focus:ring-2 focus:ring-sky-500"
              required
            />
            <input
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="border border-gray-300 p-2 rounded w-full focus:ring-2 focus:ring-sky-500"
              required
            />
            <input
              placeholder="Unit"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              className="border border-gray-300 p-2 rounded w-full"
            />
            <input
              placeholder="Opening Stock"
              type="number"
              value={form.opening_stock}
              onChange={(e) => setForm({ ...form, opening_stock: e.target.value })}
              className="border border-gray-300 p-2 rounded w-full"
            />
            <input
              placeholder="Remarks"
              value={form.remarks}
              onChange={(e) => setForm({ ...form, remarks: e.target.value })}
              className="border border-gray-300 p-2 rounded w-full"
            />
            <div className="col-span-2 flex gap-4">
              <button 
                type="submit"
                disabled={loading}
                className="bg-sky-600 text-white px-4 py-2 rounded hover:bg-sky-700 transition disabled:bg-gray-400"
              >
                {loading ? "Processing..." : (form.id ? "Update" : "Add")} Material
              </button>
              {form.id && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 border rounded hover:bg-gray-100"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Table Card */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-xl font-semibold mb-4 text-gray-700">Material List</h3>
        {loading && <div className="text-center py-4">Loading materials...</div>}
        <table className="w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="p-3 text-left">Code</th>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Unit</th>
              <th className="p-3 text-left">Stock</th>
              <th className="p-3 text-left">Remarks</th>
              {user?.role === 'admin' && <th className="p-3 text-left">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {materials.map((m) => (
              <tr key={m.id} className="even:bg-gray-50 hover:bg-gray-100 transition">
                <td className="p-3">{m.code}</td>
                <td className="p-3">{m.name}</td>
                <td className="p-3">{m.unit}</td>
                <td className="p-3">{m.current_qty ?? m.opening_stock}</td>
                <td className="p-3">{m.remarks}</td>
                {user?.role === 'admin' && (
                  <td className="p-3 space-x-2">
                    <button
                      onClick={() => setForm(m)}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(m.id)}
                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded"
                    >
                      Delete
                    </button>
                    <button
                      onClick={() => setAdjustForm({ id: m.id, qty: "", note: "" })}
                      className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded"
                    >
                      Adjust
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Adjust Form - Only show for admin users */}
      {adjustForm.id && user?.role === 'admin' && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-xl font-semibold mb-4 text-gray-700">Adjust Stock</h3>
          <form onSubmit={handleAdjust} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="number"
              placeholder="Qty (+/-)"
              value={adjustForm.qty}
              onChange={(e) => setAdjustForm({ ...adjustForm, qty: e.target.value })}
              className="border border-gray-300 p-2 rounded w-full"
              required
            />
            <input
              placeholder="Note"
              value={adjustForm.note}
              onChange={(e) => setAdjustForm({ ...adjustForm, note: e.target.value })}
              className="border border-gray-300 p-2 rounded w-full"
            />
            <div className="col-span-2 flex gap-4">
              <button 
                type="submit"
                disabled={loading}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition disabled:bg-gray-400"
              >
                {loading ? "Processing..." : "Apply"}
              </button>
              <button
                type="button"
                onClick={() => setAdjustForm({ id: null, qty: "", note: "" })}
                className="px-4 py-2 border rounded hover:bg-gray-100"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}