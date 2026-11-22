<?php

namespace App\Http\Controllers;

use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProductController extends Controller
{
    /**
     * Daftar semua produk aktif. Eager load category/variants/images untuk
     * menghindari N+1 query (relasi images sudah orderBy sort_order di model).
     * `variants.product` karena ProductVariantResource menghitung harga efektif
     * (price_override ?? base_price) dari produk induknya.
     *
     * Opsional `?category=<slug>`: hanya produk di kategori itu, dan hanya
     * kalau kategorinya aktif. Slug tidak dikenal / kategori nonaktif → list
     * kosong (200), bukan error — halaman web yang memutuskan 404.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $validated = $request->validate([
            'category' => ['nullable', 'string', 'max:255'],
        ]);
        $categorySlug = $validated['category'] ?? null;

        $products = Product::query()
            ->where('is_active', true)
            ->when($categorySlug !== null, fn (Builder $query) => $query
                ->whereHas('category', fn (Builder $category) => $category
                    ->where('slug', $categorySlug)
                    ->where('is_active', true)))
            ->with(['category', 'variants.product', 'images'])
            ->orderBy('id')
            ->get();

        return ProductResource::collection($products);
    }

    /**
     * Detail satu produk berdasarkan slug. 404 (JSON) kalau slug tidak ada
     * atau produknya tidak aktif.
     */
    public function show(string $slug): ProductResource
    {
        $product = Product::query()
            ->where('slug', $slug)
            ->where('is_active', true)
            ->with(['category', 'variants.product', 'images'])
            ->firstOrFail();

        return new ProductResource($product);
    }
}
