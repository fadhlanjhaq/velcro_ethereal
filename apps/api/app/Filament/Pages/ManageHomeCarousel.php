<?php

namespace App\Filament\Pages;

use App\Filament\Resources\Products\ProductResource;
use App\Models\Product;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Filament\Schemas\Components\EmbeddedTable;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Concerns\InteractsWithTable;
use Filament\Tables\Contracts\HasTable;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

/**
 * "Carousel Beranda" — urutan produk di carousel section koleksi beranda
 * (GET /api/home-products). Tabel berisi semua produk dengan
 * featured_on_home = true; urutan diatur drag-and-drop (home_sort_order).
 *
 * Menambah produk ke beranda / mengganti foto cutout / skala dilakukan di form
 * produk (section "Carousel Beranda"). Produk hanya benar-benar tampil di
 * situs kalau aktif DAN punya foto cutout — dua kolom ikon di tabel menandai
 * produk yang belum memenuhi syarat itu.
 *
 * View: default 'filament-panels::pages.page' (merender $this->content).
 */
class ManageHomeCarousel extends Page implements HasTable
{
    use InteractsWithTable;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedPhoto;

    protected static ?string $navigationLabel = 'Carousel Beranda';

    protected static ?string $title = 'Carousel Beranda';

    public function getSubheading(): ?string
    {
        return 'Seret baris untuk mengatur urutan di beranda. Produk tampil di situs hanya kalau aktif dan foto cutout-nya sudah diisi. '
            .'Untuk menambah produk, aktifkan "Tampilkan di beranda" di form produk.';
    }

    public function table(Table $table): Table
    {
        return $table
            ->query(Product::query()
                ->where('featured_on_home', true)
                ->with('category'))
            // Urutan di admin = urutan di beranda (lihat HomeProductController).
            ->reorderable('home_sort_order')
            ->defaultSort(fn (Builder $query): Builder => $query
                ->orderBy('home_sort_order')
                ->orderBy('id'))
            ->paginated(false)
            ->columns([
                ImageColumn::make('cutout_image_path')
                    ->label('Cutout')
                    ->disk('public')
                    ->placeholder('—'),
                TextColumn::make('name')
                    ->label('Nama'),
                TextColumn::make('category.name')
                    ->label('Kategori')
                    ->placeholder('—'),
                IconColumn::make('is_active')
                    ->label('Aktif')
                    ->boolean(),
                IconColumn::make('has_cutout')
                    ->label('Cutout ada')
                    ->state(fn (Product $record): bool => filled($record->cutout_image_path))
                    ->boolean(),
            ])
            ->recordActions([
                Action::make('edit')
                    ->label('Edit')
                    ->icon(Heroicon::OutlinedPencilSquare)
                    ->url(fn (Product $record): string => ProductResource::getUrl('edit', ['record' => $record])),
                Action::make('removeFromHome')
                    ->label('Keluarkan dari beranda')
                    ->icon(Heroicon::OutlinedXMark)
                    ->color('danger')
                    ->requiresConfirmation()
                    ->modalHeading('Keluarkan dari beranda?')
                    ->modalDescription('Produk tidak lagi tampil di carousel beranda. Produknya sendiri, foto cutout, dan skalanya tidak dihapus.')
                    ->modalSubmitActionLabel('Keluarkan')
                    ->action(function (Product $record): void {
                        $record->update(['featured_on_home' => false]);

                        Notification::make()
                            ->success()
                            ->title('Produk dikeluarkan dari beranda')
                            ->send();
                    }),
            ])
            ->emptyStateHeading('Belum ada produk di carousel beranda')
            ->emptyStateDescription('Aktifkan "Tampilkan di beranda" dan isi foto cutout di form produk.');
    }

    public function content(Schema $schema): Schema
    {
        return $schema
            ->components([
                EmbeddedTable::make(),
            ]);
    }
}
