<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
   public function run(): void
    {
        $this->call(MaterialsSeeder::class);//  Call our custommaterial seeder

        $this->call(\Database\Seeders\CustomersSeeder::class);  // call cutomer seeder



        User::factory(10)->create();

        User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',

    


        ]);
    }
}
