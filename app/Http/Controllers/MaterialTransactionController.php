<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use App\Models\Material;
use App\Models\MaterialTransaction;

class MaterialTransactionController extends Controller
{
    // GET /api/material-transactions
    public function index(Request $request)
    {
        $perPage = (int) $request->query('per_page', 1000);
        $tx = MaterialTransaction::with('material')->latest()->paginate($perPage);
        return response()->json($tx);
    }

    // GET /api/material-transactions/{id}
    public function show(MaterialTransaction $materialTransaction)
    {
        return response()->json($materialTransaction->load('material'));
    }

    // POST /api/material-transactions
    public function store(Request $request)
    {
        $data = $request->validate([
            'material_id' => 'required|exists:materials,id',
            'type' => 'required|in:in,out',
            'qty' => 'required|numeric|min:0.0001',
            'reference_type' => 'nullable|string',
            'reference_no' => 'nullable|string',
            'note' => 'nullable|string',
        ]);

        return DB::transaction(function () use ($data) {
            $trans = MaterialTransaction::create($data);

            $material = Material::findOrFail($data['material_id']);

            if (Schema::hasColumn('materials', 'current_qty')) {
                $material->current_qty = ($material->current_qty ?? 0) + ($data['type'] === 'in' ? $data['qty'] : -$data['qty']);
            } elseif (Schema::hasColumn('materials', 'opening_stock')) {
                $material->opening_stock = ($material->opening_stock ?? 0) + ($data['type'] === 'in' ? $data['qty'] : -$data['qty']);
            } else {
                $material->current_qty = ($material->current_qty ?? 0) + ($data['type'] === 'in' ? $data['qty'] : -$data['qty']);
            }

            $material->save();

            return response()->json($trans->load('material'), 201);
        });
    }

    // PUT/PATCH /api/material-transactions/{materialTransaction}
    public function update(Request $request, MaterialTransaction $materialTransaction)
    {
        $data = $request->validate([
            'material_id' => 'required|exists:materials,id',
            'type' => 'required|in:in,out',
            'qty' => 'required|numeric|min:0.0001',
            'reference_type' => 'nullable|string',
            'reference_no' => 'nullable|string',
            'note' => 'nullable|string',
        ]);

        return DB::transaction(function () use ($materialTransaction, $data) {
            $old = $materialTransaction->fresh();
            $mat = Material::findOrFail($old->material_id);

            $oldEffect = ($old->type === 'in' ? 1 : -1) * $old->qty;
            if (Schema::hasColumn('materials', 'current_qty')) {
                $mat->current_qty = ($mat->current_qty ?? 0) - $oldEffect;
            } elseif (Schema::hasColumn('materials', 'opening_stock')) {
                $mat->opening_stock = ($mat->opening_stock ?? 0) - $oldEffect;
            } else {
                $mat->current_qty = ($mat->current_qty ?? 0) - $oldEffect;
            }

            $newMat = $mat;
            if ($data['material_id'] != $old->material_id) {
                $newMat = Material::findOrFail($data['material_id']);
            }

            $newEffect = ($data['type'] === 'in' ? 1 : -1) * $data['qty'];
            if (Schema::hasColumn('materials', 'current_qty')) {
                $newMat->current_qty = ($newMat->current_qty ?? 0) + $newEffect;
            } elseif (Schema::hasColumn('materials', 'opening_stock')) {
                $newMat->opening_stock = ($newMat->opening_stock ?? 0) + $newEffect;
            } else {
                $newMat->current_qty = ($newMat->current_qty ?? 0) + $newEffect;
            }

            $mat->save();
            if ($newMat->id !== $mat->id) {
                $newMat->save();
            }

            $materialTransaction->update($data);

            return response()->json($materialTransaction->load('material'));
        });
    }

    // DELETE /api/material-transactions/{materialTransaction}
    public function destroy(MaterialTransaction $materialTransaction)
    {
        return DB::transaction(function () use ($materialTransaction) {
            $mat = Material::findOrFail($materialTransaction->material_id);
            $effect = ($materialTransaction->type === 'in' ? 1 : -1) * $materialTransaction->qty;

            if (Schema::hasColumn('materials', 'current_qty')) {
                $mat->current_qty = ($mat->current_qty ?? 0) - $effect;
            } elseif (Schema::hasColumn('materials', 'opening_stock')) {
                $mat->opening_stock = ($mat->opening_stock ?? 0) - $effect;
            } else {
                $mat->current_qty = ($mat->current_qty ?? 0) - $effect;
            }

            $mat->save();
            $materialTransaction->delete();

            return response()->json(null, 204);
        });
    }
}