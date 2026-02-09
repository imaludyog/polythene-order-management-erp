// src/components/MaterialForm.jsx
import { useState, useEffect } from "react";

export default function MaterialForm({ initialData = null, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    code: "",
    name: "",
    unit: "kg",
    opening_stock: "",
    remarks: ""
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        code: initialData.code ?? "",
        name: initialData.name ?? "",
        unit: initialData.unit ?? "kg",
        opening_stock: initialData.opening_stock ?? "",
        remarks: initialData.remarks ?? ""
      });
    }
  }, [initialData]);

  function change(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  function submit(e) {
    e.preventDefault();
    // coerce numbers if needed
    const payload = { ...form };
    if (payload.opening_stock === "") delete payload.opening_stock;
    onSubmit(payload);
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <label className="block text-sm">Code</label>
        <input name="code" required value={form.code} onChange={change} className="w-full border rounded px-3 py-2" />
      </div>
      <div>
        <label className="block text-sm">Name</label>
        <input name="name" required value={form.name} onChange={change} className="w-full border rounded px-3 py-2" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm">Unit</label>
          <input name="unit" value={form.unit} onChange={change} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm">Opening Stock</label>
          <input name="opening_stock" type="number" step="0.01" value={form.opening_stock} onChange={change} className="w-full border rounded px-3 py-2" />
        </div>
      </div>
      <div>
        <label className="block text-sm">Remarks</label>
        <textarea name="remarks" value={form.remarks} onChange={change} className="w-full border rounded px-3 py-2" />
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="px-3 py-2 border rounded">Cancel</button>
        <button type="submit" className="px-3 py-2 bg-green-600 text-white rounded">Save</button>
      </div>
    </form>
  );
}
