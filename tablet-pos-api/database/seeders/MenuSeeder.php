<?php

namespace Database\Seeders;

use App\Models\Menu;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class MenuSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Menu::create([
            'name' => 'Nasi Goreng Spesial',
            'category' => 'Makanan',
            'price' => 15000,
            'image' => ''
        ]);

        Menu::create([
            'name' => 'Mie Ayam',
            'category' => 'Makanan',
            'price' => 12000,
            'image' => ''
        ]);

        Menu::create([
            'name' => 'Es Teh Manis',
            'category' => 'Minuman',
            'price' => 3000,
            'image' => ''
        ]);

        Menu::create([
            'name' => 'Kopi Hitam',
            'category' => 'Minuman',
            'price' => 5000,
            'image' => ''
        ]);

        Menu::create([
            'name' => 'Pisang Goreng',
            'category' => 'Snack',
            'price' => 5000,
            'image' => ''
        ]);

        Menu::create([
            'name' => 'Tahu Goreng',
            'category' => 'Snack',
            'price' => 4000,
            'image' => ''
        ]);
    }
}
