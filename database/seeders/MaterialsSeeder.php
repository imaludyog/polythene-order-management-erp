<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Schema;
use App\Models\Material;
use App\Models\MaterialTransaction;

class MaterialsSeeder extends Seeder
{
    public function run(): void
    {
        // Items to seed (change quantities to your starting stock)
        $items = [
            ['name'=>'LLDPE', 'code'=>'LLDPE', 'unit'=>'kg', 'qty'=>1000.0, 'min'=>100.0],
            ['name'=>'LDPE',  'code'=>'LDPE',  'unit'=>'kg', 'qty'=>500.0,  'min'=>50.0],
            ['name'=>'Master Batch', 'code'=>'MB', 'unit'=>'kg', 'qty'=>50.0, 'min'=>5.0],
        ];

        foreach ($items as $it) {
            // create or get (we use firstOrNew + save to avoid mass-assignment problems)
            $material = Material::firstOrNew(['name' => $it['name']]);

            // set commonly used columns if they exist
            if (Schema::hasColumn('materials', 'code')) {
                $material->code = $it['code'];
            }
            if (Schema::hasColumn('materials', 'unit')) {
                $material->unit = $it['unit'];
            }
            // prefer current_qty, fallback to opening_stock, fallback to stock_qty
            if (Schema::hasColumn('materials', 'current_qty')) {
                $material->current_qty = $it['qty'];
            } elseif (Schema::hasColumn('materials', 'opening_stock')) {
                $material->opening_stock = $it['qty'];
            } elseif (Schema::hasColumn('materials', 'stock_qty')) {
                $material->stock_qty = (int) $it['qty'];
            } else {
                // if none exist, try a generic qty column
                if (Schema::hasColumn('materials', 'qty')) {
                    $material->qty = $it['qty'];
                }
            }

            if (Schema::hasColumn('materials', 'min_qty')) {
                $material->min_qty = $it['min'];
            }

            // any other custom fields you want to set can go here
            $material->save();

            // create an initial IN transaction if table + columns exist
            if (Schema::hasTable('material_transactions')) {
                $trans = new MaterialTransaction();

                if (Schema::hasColumn('material_transactions', 'material_id')) {
                    $trans->material_id = $material->id;
                }
                if (Schema::hasColumn('material_transactions', 'type')) {
                    $trans->type = 'in';
                }
                if (Schema::hasColumn('material_transactions', 'qty')) {
                    $trans->qty = $it['qty'];
                }
                if (Schema::hasColumn('material_transactions', 'reference_type')) {
                    $trans->reference_type = 'Seeder';
                }
                if (Schema::hasColumn('material_transactions', 'reference_no')) {
                    $trans->reference_no = 'SEED-INIT';
                }
                if (Schema::hasColumn('material_transactions', 'note')) {
                    $trans->note = 'Initial stock seeded';
                }

                // Save only if at least material_id and qty were set
                if (!empty($trans->material_id) && isset($trans->qty)) {
                    $trans->save();
                }
            }
        }
    }
}
