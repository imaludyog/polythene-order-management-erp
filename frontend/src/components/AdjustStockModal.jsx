// src/components/AdjustStockModal.jsx
import { useState } from "react";
import { api } from "../services/api";

export default function AdjustStockModal({ material, onDone }) {
  const [type, setType] = useState("out");
  const [qty, setQty] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit() {
    if (!qty || Number(qty) <= 0) return alert("Enter a positive qty");
    setSaving(true);
    try {
      const res = await api.post(`/materials/${material.id}/adjust`, {
        type, qty: Number(qty), reference_type: "ManualAdjust", note
      });
      onDone(res.data); // parent will refresh list
    } catch (e) {
      alert(e.response?.data?.message || "Adjust failed");
      console.error(e);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      <div>Material: <strong>{material.name}</strong></div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm">Type</label>
          <select value={type} onChange={e => setType(e.target.value)} className="w-full border rounded p-2">
            <option value="in">IN</option>
            <option value="out">OUT</option>
          </select>
        </div>
        <div>
          <label className="block text-sm">Qty</label>
          <input type="number" step="0.01" value={qty} onChange={e => setQty(e.target.value)} className="w-full border rounded p-2" />
        </div>
      </div>
      <div>
        <label className="block text-sm">Note</label>
        <input value={note} onChange={e => setNote(e.target.value)} className="w-full border rounded px-3 py-2" />
      </div>
      <div className="flex justify-end gap-2">
        <button onClick={() => onDone(null)} className="px-3 py-2 border rounded">Cancel</button>
        <button onClick={submit} disabled={saving} className="px-3 py-2 bg-amber-600 text-white rounded">{saving ? "..." : "Record"}</button>
      </div>
    </div>
  );
}
