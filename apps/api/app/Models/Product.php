<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

#[Fillable([
    'category_id', 'name', 'slug', 'description', 'description_en', 'story', 'story_en', 'base_price', 'weight_grams', 'is_active',
    'featured_on_home', 'home_sort_order', 'home_scale', 'cutout_image_path',
])]
class Product extends Model
{
    use HasFactory;

    /**
     * Carousel beranda:
     *  - Produk yang baru diaktifkan ke beranda (featured_on_home false → true)
     *    ditaruh di urutan paling akhir (max + 1), kecuali home_sort_order sudah
     *    terisi (> 0). Urutan selanjutnya diatur admin lewat drag-and-drop di
     *    halaman Filament "Carousel Beranda".
     *  - Foto cutout lama dihapus dari disk 'public' saat diganti/dikosongkan,
     *    dan saat produk dihapus — Filament tidak menghapus file lama sendiri.
     */
    protected static function booted(): void
    {
        static::saving(function (Product $product): void {
            if (! $product->isDirty('featured_on_home') || ! $product->featured_on_home) {
                return;
            }

            if ((int) $product->home_sort_order > 0) {
                return;
            }

            $product->home_sort_order = ((int) static::query()->max('home_sort_order')) + 1;
        });

        // Di event `updated`, getOriginal() masih berisi nilai sebelum save
        // (syncOriginal baru dijalankan setelah event `saved`).
        static::updated(function (Product $product): void {
            if (! $product->wasChanged('cutout_image_path')) {
                return;
            }

            static::deleteCutoutFile($product->getOriginal('cutout_image_path'));
        });

        static::deleted(function (Product $product): void {
            static::deleteCutoutFile($product->cutout_image_path);
        });
    }

    /**
     * Hapus file cutout dari disk 'public'. Hanya untuk path relatif hasil
     * upload Filament — URL absolut / path aset statis (lihat
     * ResolvesStorageUrl) dibiarkan.
     */
    protected static function deleteCutoutFile(?string $path): void
    {
        if ($path === null || $path === ''
            || str_starts_with($path, 'http://')
            || str_starts_with($path, 'https://')
            || str_starts_with($path, '/')
        ) {
            return;
        }

        Storage::disk('public')->delete($path);
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'base_price' => 'decimal:2',
            'weight_grams' => 'integer',
            'is_active' => 'boolean',
            'featured_on_home' => 'boolean',
            'home_sort_order' => 'integer',
            'home_scale' => 'integer',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderBy('sort_order');
    }
}
