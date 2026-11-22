<?php

namespace App\Http\Controllers;

use App\Http\Resources\StorefrontCategoryResource;
use App\Models\Category;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CategoryController extends Controller
{
    /**
     * Kategori untuk navigasi storefront: hanya kategori aktif yang punya
     * minimal satu produk aktif (supaya menu/filter tidak mengarah ke halaman
     * kosong). Urutan = urutan drag-and-drop di admin (sort_order), lalu id
     * untuk kategori yang belum diurutkan.
     */
    public function index(): AnonymousResourceCollection
    {
        $categories = Category::query()
            ->where('is_active', true)
            ->whereHas('products', fn (Builder $query) => $query->where('is_active', true))
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return StorefrontCategoryResource::collection($categories);
    }
}
