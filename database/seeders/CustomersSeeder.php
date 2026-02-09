<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Customer;

class CustomersSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            [
                'code' => 'CUST001',
                'name' => 'Mahesh Traders',
                'company' => 'Mahesh Group',
                'email' => 'mahesh@example.com',
                'phone' => '0771234567',
                'address' => 'Colombo',
                'credit_limit' => 50000,
                'remarks' => 'Local reseller',
            ],
            [
                'code' => 'CUST002',
                'name' => 'Ruwan Supplies',
                'company' => 'Ruwan Pvt Ltd',
                'email' => 'ruwan@example.com',
                'phone' => '0772345678',
                'address' => 'Galle',
                'credit_limit' => 25000,
                'remarks' => 'Corporate buyer',
            ],
        ];

        foreach ($items as $it) {
            Customer::firstOrCreate(['code' => $it['code']], $it);
        }
    }
}