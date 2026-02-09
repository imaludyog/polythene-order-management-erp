<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Material;
use Illuminate\Support\Facades\Schema;


class MaterialController extends Controller
{
    // GET /api/materials
    public function index(Request $request)
    {
        // optional: pagination ?page=1&per_page=20
        $perPage = (int) $request->query('per_page', 1000); // set high default for now
        $materials = Material::orderBy('name')->paginate($perPage);
        return response()->json($materials);
    }

    // POST /api/materials
    public function store(Request $request)
    {
        $data = $request->validate([
            'code' => 'required|string|max:50|unique:materials,code',
            'name' => 'required|string|max:100',
            'unit' => 'nullable|string|max:20',
            'opening_stock' => 'nullable|numeric|min:0',
            'remarks' => 'nullable|string',
        ]);

       // set current_qty from opening_stock (or 0 if none)
$data['current_qty'] = $data['opening_stock'] ?? 0;

$material = Material::create($data);


        return response()->json($material, 201);
    }

    // GET /api/materials/{material}
    public function show(Material $material)
    {
        return response()->json($material);
    }

    // PUT/PATCH /api/materials/{material}
    public function update(Request $request, Material $material)
    {
        $data = $request->validate([
            'code' => 'required|string|max:50|unique:materials,code,' . $material->id,
            'name' => 'required|string|max:100',
            'unit' => 'nullable|string|max:20',
            'opening_stock' => 'nullable|numeric|min:0',
            'remarks' => 'nullable|string',
        ]);

        $material->update($data);
        return response()->json($material);
    }

    // DELETE /api/materials/{material}
    public function destroy(Material $material)
    {
        $material->delete();
        return response()->json(null, 204);
    }

    // POST /api/materials/{material}/adjust
public function adjust(Request $request, Material $material)
{
    $data = $request->validate([
        'qty' => 'required|numeric',
        'note' => 'nullable|string',
    ]);

    // If you use current_qty
    if (Schema::hasColumn('materials', 'current_qty')) {
        $material->current_qty += $data['qty'];
    } 
    // If you use opening_stock
    elseif (Schema::hasColumn('materials', 'opening_stock')) {
        $material->opening_stock += $data['qty'];
    }

    $material->save();

    // Optional: create transaction row
    if (\Schema::hasTable('material_transactions')) {
        \App\Models\MaterialTransaction::create([
            'material_id' => $material->id,
            'type' => $data['qty'] > 0 ? 'in' : 'out',
            'qty' => abs($data['qty']),
            'reference_type' => 'Manual Adjust',
            'reference_no' => 'ADJ-' . now()->format('YmdHis'),
            'note' => $data['note'] ?? 'Adjustment',
        ]);
    }

    return response()->json($material);
}

}
