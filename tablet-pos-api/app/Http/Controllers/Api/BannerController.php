<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Banner;
use Illuminate\Http\Request;

class BannerController extends Controller
{
    public function index()
    {
        // Tampilkan banner yang aktif saja untuk customer, atau semua jika ada parameter 'all'
        if (request()->has('all')) {
            return response()->json(Banner::orderBy('created_at', 'desc')->get());
        }
        return response()->json(Banner::where('active', true)->orderBy('created_at', 'desc')->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'image' => 'required|string', // Base64 string
            'title' => 'nullable|string',
        ]);

        $banner = Banner::create([
            'title' => $request->title,
            'image' => $request->image,
            'active' => true
        ]);

        return response()->json($banner, 201);
    }

    public function update(Request $request, $id)
    {
        $banner = Banner::findOrFail($id);
        $banner->update($request->all());
        return response()->json($banner);
    }

    public function destroy($id)
    {
        Banner::destroy($id);
        return response()->json(['message' => 'Banner deleted']);
    }
}