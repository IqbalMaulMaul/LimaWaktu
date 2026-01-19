<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Models\Menu;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TransactionController extends Controller
{
    public function index()
    {
        // Ambil transaksi beserta item-nya, urutkan dari yang terbaru
        $transactions = Transaction::with('items')->orderBy('created_at', 'desc')->get();
        return response()->json($transactions);
    }

    public function store(Request $request)
    {
        $request->validate([
            'items' => 'required|array',
            'items.*.menu_id' => 'required|exists:menus,id',
            'items.*.qty' => 'required|integer|min:1',
            'paid' => 'required|numeric',
            'customer_name' => 'nullable|string',
            'payment_method' => 'nullable|string',
            'payment_proof' => 'nullable|string',
        ]);

        DB::beginTransaction();
        try {
            $total = 0;
            // Hitung total harga server-side untuk keamanan
            foreach ($request->items as $item) {
                $menu = Menu::find($item['menu_id']);
                $total += $menu->price * $item['qty'];
            }

            $transaction = new Transaction();
            $transaction->user_id = $request->user() ? $request->user()->id : null;
            $transaction->total = $total;
            $transaction->paid = $request->paid;
            $transaction->change = $request->paid - $total;
            $transaction->customer_name = $request->customer_name ?? 'Pelanggan';
            $transaction->payment_method = $request->payment_method ?? 'CASH';
            $transaction->payment_proof = $request->payment_proof;
            $transaction->save();

            foreach ($request->items as $item) {
                $menu = Menu::find($item['menu_id']);
                TransactionItem::create([
                    'transaction_id' => $transaction->id,
                    'menu_id' => $menu->id,
                    'qty' => $item['qty'],
                    'price' => $menu->price
                ]);
            }

            DB::commit();
            
            return response()->json(['message' => 'Transaction success', 'data' => $transaction], 201);

        } catch (\Exception $e) {
            DB::rollback();
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }
}