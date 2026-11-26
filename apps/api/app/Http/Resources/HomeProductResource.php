<?php

namespace App\Http\Resources;

use App\Support\ResolvesStorageUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Produk untuk carousel beranda (GET /api/home-products). Terpisah dari
 * ProductResource supaya kontrak /api/products tidak berubah.
 *
 * - base_price: string decimal seperti ProductResource ("850000.00").
 * - cutout_url: foto cutout transparan untuk panggung carousel.
 * - image_url: foto pertama produk (null kalau tidak ada) — dipakai sebagai
 *   thumbnail item keranjang, sama seperti halaman produk.
 * - home_scale: skala foto di carousel, persen (50–100).
 * - variants: bentuk sama dengan /api/products (ProductVariantResource).
 */
class HomeProductResource extends JsonResource
{
    use ResolvesStorageUrl;

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            // decimal:2 cast → string di JSON, mis. "850000.00".
            'base_price' => $this->base_price,
            'category' => $this->category === null ? null : [
                'name' => $this->category->name,
                'slug' => $this->category->slug,
            ],
            'cutout_url' => $this->resolveStorageUrl($this->cutout_image_path),
            'image_url' => $this->resolveStorageUrl($this->images->first()?->url),
            'home_scale' => (int) $this->home_scale,
            'variants' => ProductVariantResource::collection($this->variants),
        ];
    }
}
