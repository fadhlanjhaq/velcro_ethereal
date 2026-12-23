<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['name', 'slug', 'description', 'description_en', 'parent_id', 'is_active', 'sort_order'])]
class Category extends Model
{
    use HasFactory;

    /**
     * Kategori baru otomatis ditaruh paling bawah urutan (max + 1), kecuali
     * sort_order sudah diisi eksplisit (> 0). Urutan selanjutnya diatur admin
     * lewat drag-and-drop di tabel kategori Filament.
     */
    protected static function booted(): void
    {
        static::creating(function (Category $category): void {
            if ((int) $category->sort_order > 0) {
                return;
            }

            $category->sort_order = ((int) static::query()->max('sort_order')) + 1;
        });
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(Category::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(Category::class, 'parent_id');
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }
}
