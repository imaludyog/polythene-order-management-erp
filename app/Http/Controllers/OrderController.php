<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Schema;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Material;
use App\Models\MaterialTransaction;

class OrderController extends Controller
{
    // GET /api/orders
    public function index(Request $request)
    {
        $user = $request->user();

        // Admins see all; customers see only their orders
        if ($user && $user->role === 'admin') {
            return Order::with(['customer','items.material'])->latest()->paginate(20);
        }

        return Order::with(['items.material'])
                    ->where('customer_id', $user->id)
                    ->latest()
                    ->paginate(20);
    }

    // GET /api/orders/{order}
    public function show(Order $order, Request $request)
    {
        $user = $request->user();
        if ($user->role !== 'admin' && $order->customer_id !== $user->id) {
            return response()->json(['message'=>'Forbidden'], 403);
        }
        return $order->load(['customer','items.material']);
    }

    // POST /api/orders
    public function store(Request $request)
    {
        $user = $request->user();

        $data = $request->validate([
            'customer_id' => 'nullable|exists:users,id',
            
            // NEW Delivery fields
            'contact_name' => 'required|string|max:255',
            'contact_number' => 'required|string|max:20',
            'delivery_address' => 'required|string|max:500',
            'city' => 'required|string|max:100',
            'state' => 'required|string|max:100',
            'postal_code' => 'required|string|max:20',
            'delivery_notes' => 'nullable|string|max:1000',
            
            // Existing fields
            'specs' => 'nullable|array',
            'remarks' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.material_id' => 'required|exists:materials,id',
            'items.*.qty' => 'required|numeric|min:0.0001',
            'items.*.unit_price' => 'nullable|numeric|min:0',
            'items.*.note' => 'nullable|string',
        ]);

        // If a customer is a regular user, force customer_id = logged user
        if ($user->role !== 'admin') {
            $data['customer_id'] = $user->id;
        } elseif (empty($data['customer_id'])) {
            $data['customer_id'] = $user->id;
        }

        return DB::transaction(function () use ($data) {

            // Pre-check stock availability
            foreach ($data['items'] as $it) {
                $mat = Material::findOrFail($it['material_id']);
                $available = 0;
                if (Schema::hasColumn('materials', 'current_qty')) $available = $mat->current_qty ?? 0;
                elseif (Schema::hasColumn('materials', 'opening_stock')) $available = $mat->opening_stock ?? 0;
                elseif (Schema::hasColumn('materials', 'stock_qty')) $available = $mat->stock_qty ?? 0;

                if ($available < $it['qty']) {
                    return response()->json([
                        'message' => "Insufficient stock for material '{$mat->name}' (available: {$available})"
                    ], 422);
                }
            }

            $order = Order::create([
                'code' => 'ORD-' . date('YmdHis') . '-' . Str::upper(Str::random(3)),
                'customer_id' => $data['customer_id'] ?? null,
                
                // NEW Delivery fields
                'contact_name' => $data['contact_name'],
                'contact_number' => $data['contact_number'],
                'delivery_address' => $data['delivery_address'],
                'city' => $data['city'],
                'state' => $data['state'],
                'postal_code' => $data['postal_code'],
                'delivery_notes' => $data['delivery_notes'] ?? null,
                
                // Existing fields
                'specs' => $data['specs'] ?? null,
                'remarks' => $data['remarks'] ?? null,
                'total' => 0,
                'status' => 'pending',
            ]);

            $total = 0;
            foreach ($data['items'] as $it) {
                $mat = Material::findOrFail($it['material_id']);
                $qty = (float) $it['qty'];
                $unit_price = isset($it['unit_price']) ? (float)$it['unit_price'] : 0;
                $line_total = $unit_price * $qty;

                $orderItem = OrderItem::create([
                    'order_id' => $order->id,
                    'material_id' => $mat->id,
                    'qty' => $qty,
                    'unit_price' => $unit_price,
                    'line_total' => $line_total,
                    'note' => $it['note'] ?? null,
                ]);

                // Deduct stock (prefer current_qty)
                if (Schema::hasColumn('materials','current_qty')) {
                    $mat->current_qty = ($mat->current_qty ?? 0) - $qty;
                } elseif (Schema::hasColumn('materials','opening_stock')) {
                    $mat->opening_stock = ($mat->opening_stock ?? 0) - $qty;
                } elseif (Schema::hasColumn('materials','stock_qty')) {
                    $mat->stock_qty = ($mat->stock_qty ?? 0) - $qty;
                } else {
                    // if none exist, attempt to set current_qty
                    $mat->current_qty = ($mat->current_qty ?? 0) - $qty;
                }
                $mat->save();

                // Create material transaction 'out'
                if (class_exists(MaterialTransaction::class)) {
                    MaterialTransaction::create([
                        'material_id' => $mat->id,
                        'type' => 'out',
                        'qty' => $qty,
                        'reference_type' => 'Order',
                        'reference_no' => $order->code,
                        'note' => 'Order ' . $order->code,
                    ]);
                }

                $total += $line_total;
            }

            $order->total = $total;
            $order->save();

            return response()->json($order->load(['items.material','customer']), 201);
        });
    }

    // PUT /api/orders/{order} (status update or remarks)
    public function update(Request $request, Order $order)
    {
        $user = $request->user();
        // only admin can change items/major things; customer maybe change remarks
        $data = $request->validate([
            'status' => 'nullable|in:pending,processing,in_production,completed,cancelled',
            'remarks' => 'nullable|string',
        ]);

        // If changing to cancelled or similar, you might want to roll back stock — implement as needed.
        $order->update($data);
        return response()->json($order->fresh()->load(['items.material','customer']));
    }

    // DELETE /api/orders/{order} (admin only recommended)
    public function destroy(Request $request, Order $order)
    {
        $user = $request->user();
        if ($user->role !== 'admin') {
            return response()->json(['message'=>'Forbidden'], 403);
        }

        return DB::transaction(function () use ($order) {
            // restore stock if needed
            foreach ($order->items as $item) {
                $mat = Material::findOrFail($item->material_id);
                if (Schema::hasColumn('materials','current_qty')) {
                    $mat->current_qty = ($mat->current_qty ?? 0) + $item->qty;
                } elseif (Schema::hasColumn('materials','opening_stock')) {
                    $mat->opening_stock = ($mat->opening_stock ?? 0) + $item->qty;
                } elseif (Schema::hasColumn('materials','stock_qty')) {
                    $mat->stock_qty = ($mat->stock_qty ?? 0) + $item->qty;
                } else {
                    $mat->current_qty = ($mat->current_qty ?? 0) + $item->qty;
                }
                $mat->save();

                // delete related material_transactions if any
                if (class_exists(MaterialTransaction::class)) {
                    MaterialTransaction::where('reference_type','Order')
                        ->where('reference_no',$order->code)
                        ->where('material_id',$item->material_id)
                        ->delete();
                }
            }

            $order->delete();
            return response()->json(null, 204);
        });
    }
}