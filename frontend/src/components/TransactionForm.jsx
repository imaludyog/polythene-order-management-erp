// src/components/TransactionForm.jsx
import { useEffect, useState } from "react";

export default function TransactionForm({ initial = null, materials = [], onCancel, onSave }) {
  const [form, setForm] = useState({
    material_id: initial?.material_id ?? (materials[0]?.id ?? ""),
    type: initial?.type ?? "out",
    qty: initial?.qty ?? "",
    reference_type: initial?.reference_type ?? "",
    reference_no: initial?.reference_no ?? "",
    note: initial?.note ?? "",
  });

  useEffect(() => {
    if (initial) {
      setForm({
        material_id: initial.material_id,
        type: initial.type,
        qty: initial.qty,
        reference_type: initial.reference_type ?? "",
        reference_no: initial.reference_no ?? "",
        note: initial.note ?? "",
      });
    }
  }, [initial]);

  function change(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  function submit(e) {
    e.preventDefault();
    if (!form.material_id) return alert("Choose a material");
    if (!form.qty || Number(form.qty) <= 0) return alert("Enter a positive qty");
    onSave(form);
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <label className="block text-sm">Material</label>
        <select name="material_id" value={form.material_id} onChange={change} className="w-full border rounded p-2">
          <option value="">-- choose material --</option>
          {materials.map(m => <option key={m.id} value={m.id}>{m.code} — {m.name}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm">Type</label>
          <select name="type" value={form.type} onChange={change} className="w-full border rounded p-2">
            <option value="in">IN (add)</option>
            <option value="out">OUT (use)</option>
          </select>
        </div>
        <div>
          <label className="block text-sm">Qty</label>
          <input name="qty" type="number" step="0.01" value={form.qty} onChange={change} className="w-full border rounded p-2" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <input name="reference_type" value={form.reference_type} onChange={change} placeholder="Reference type (PO/Order/etc)" className="border p-2 rounded" />
        <input name="reference_no" value={form.reference_no} onChange={change} placeholder="Reference no." className="border p-2 rounded" />
      </div>

      <div>
        <label className="block text-sm">Note</label>
        <input name="note" value={form.note} onChange={change} className="w-full border rounded p-2" />
      </div>

      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="px-3 py-2 border rounded">Cancel</button>
        <button type="submit" className="px-3 py-2 bg-sky-600 text-white rounded">Save</button>
      </div>
    </form>
  );
}
