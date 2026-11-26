<?php

namespace App\Http\Controllers;

use App\Http\Resources\HomeProductResource;
use App\Models\Product;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class HomeProductController extends Controller
{
    /**
     * Produk untuk carousel beranda: aktif, ditandai "Tampilkan di beranda",
     * dan sudah punya foto cutout (tanpa cutout tidak ada yang bisa
     * ditampilkan di panggung). Urutan = drag-and-drop di halaman Filament
     * "Carousel Beranda" (home_sort_order), lalu id.
     *
     * Eager load sama dengan ProductController: `variants.product` karena
     * ProductVariantResource menghitung harga efektif dari produk induknya,
     * `images` untuk image_url (thumbnail keranjang).
     */
    public function index(): AnonymousResourceCollection
    {
        $products = Product::query()
            ->where('is_active', true)
            ->where('featured_on_home', true)
            ->whereNotNull('cutout_image_path')
            ->where('cutout_image_path', '!=', '')
            ->with(['category', 'variants.product', 'images'])
            ->orderBy('home_sort_order')
            ->orderBy('id')
            ->get();

        return HomeProductResource::collection($products);
    }
}
