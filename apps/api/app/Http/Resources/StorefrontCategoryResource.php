<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Kategori untuk navigasi storefront (menu Collections + filter /shop) via
 * GET /api/categories. Terpisah dari CategoryResource, yang tetap dipakai
 * nested di ProductResource dengan kontrak id/name/slug saja.
 */
class StorefrontCategoryResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            // Opsional (null = belum diisi); web yang memilih sesuai bahasa.
            'description_en' => $this->description_en,
        ];
    }
}
