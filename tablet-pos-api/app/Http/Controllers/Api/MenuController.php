<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Menu;
use Illuminate\Http\Request;

class MenuController extends Controller
{
    // GET /api/menus
    public function index()
    {
        return response()->json(Menu::all());
    }

    // POST /api/menus
    public function store(Request $request)
    {
        $request->validate([
            'name'  => 'required|string',
            'category' => 'required|string',
            'price' => 'required|integer',
            'image' => 'nullable|string'
        ]);

        $menu = Menu::create($request->all());

        return response()->json($menu, 201);
    }

    // GET /api/menus/{id}
    public function show($id)
    {
        return response()->json(Menu::findOrFail($id));
    }

    // PUT /api/menus/{id}
    public function update(Request $request, $id)
    {
        $menu = Menu::findOrFail($id);

        $request->validate([
            'name'  => 'required|string',
            'category' => 'required|string',
            'price' => 'required|integer',
            'image' => 'nullable|string'
        ]);

        $menu->update($request->all());

        return response()->json($menu);
    }

    // DELETE /api/menus/{id}
    public function destroy($id)
    {
        Menu::destroy($id);

        return response()->json([
            'message' => 'Menu berhasil dihapus'
        ]);
    }
}