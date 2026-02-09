<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Material;
use App\Models\MaterialTransaction;

class DashboardController extends Controller
{
    public function index()
    {
        $totalMaterials = Material::count();

        $lowStock = Material::whereColumn('current_qty', '<', 'min_qty')
            ->get(['id', 'code', 'name', 'current_qty', 'min_qty']);

        $recentTransactions = MaterialTransaction::with('material')
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get(['id', 'material_id', 'type', 'qty', 'created_at']);

        $stockByMaterial = Material::select('name', 'current_qty')->get();

        $transactionsByDate = MaterialTransaction::selectRaw('DATE(created_at) as date, type, SUM(qty) as total')
            ->groupBy('date', 'type')
            ->orderBy('date', 'asc')
            ->get();

        return response()->json([
            'total_materials' => $totalMaterials,
            'low_stock' => $lowStock,
            'recent_transactions' => $recentTransactions,
            'stock_chart' => $stockByMaterial,
            'transactions_chart' => $transactionsByDate,
        ]);
    }
}