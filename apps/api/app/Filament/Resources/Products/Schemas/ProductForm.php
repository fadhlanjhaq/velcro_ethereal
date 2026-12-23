<?php

namespace App\Filament\Resources\Products\Schemas;

use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Utilities\Set;
use Filament\Schemas\Schema;
use Illuminate\Support\Str;

class ProductForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('name')
                    ->label('Nama')
                    ->required()
                    ->maxLength(255)
                    ->live(onBlur: true)
                    ->afterStateUpdated(function (string $operation, ?string $state, Set $set): void {
                        if ($operation === 'create') {
                            $set('slug', Str::slug((string) $state));
                        }
                    }),
                TextInput::make('slug')
                    ->required()
                    ->maxLength(255)
                    ->unique(ignoreRecord: true)
                    ->rules(['alpha_dash'])
                    ->helperText('Terisi otomatis dari nama, tetap bisa diedit manual. Dipakai sebagai URL produk di situs.'),
                Select::make('category_id')
                    ->label('Kategori')
                    ->relationship('category', 'name')
                    ->searchable()
                    ->preload()
                    ->required(),
                TextInput::make('base_price')
                    ->label('Harga dasar')
                    ->required()
                    ->numeric()
                    ->minValue(0)
                    ->prefix('Rp'),
                // Wajib di form supaya produk baru/yang diedit selalu punya
                // berat; kolomnya tetap nullable di DB untuk produk lama.
                TextInput::make('weight_grams')
                    ->label('Berat (gram)')
                    ->required()
                    ->numeric()
                    ->integer()
                    ->minValue(1)
                    ->suffix('gram')
                    ->helperText('Dipakai untuk menghitung ongkir. Isi berat produk ditambah kemasannya.'),
                Textarea::make('description')
                    ->label('Deskripsi')
                    ->required()
                    ->rows(4)
                    ->columnSpanFull(),
                Textarea::make('story')
                    ->label('Cerita produk')
                    ->rows(4)
                    ->columnSpanFull(),
                Section::make('Versi Inggris (opsional)')
                    ->description('Tampil saat pengunjung memilih bahasa Inggris. Kosongkan untuk memakai teks Indonesia.')
                    ->collapsed()
                    ->columnSpanFull()
                    ->schema([
                        Textarea::make('description_en')
                            ->label('Deskripsi (Inggris, opsional)')
                            ->rows(4),
                        Textarea::make('story_en')
                            ->label('Cerita produk (Inggris, opsional)')
                            ->rows(4),
                    ]),
                Toggle::make('is_active')
                    ->label('Publikasikan ke situs')
                    ->helperText('Kalau aktif, produk langsung tampil di katalog publik (GET /api/products). Matikan untuk menyembunyikannya dari situs.')
                    ->default(true),
                Section::make('Carousel Beranda')
                    ->description('Carousel produk di section koleksi halaman beranda. Urutan diatur di menu "Carousel Beranda".')
                    ->columns(2)
                    ->columnSpanFull()
                    ->schema([
                        Toggle::make('featured_on_home')
                            ->label('Tampilkan di beranda')
                            ->default(false)
                            ->columnSpanFull(),
                        FileUpload::make('cutout_image_path')
                            ->label('Foto Cutout (Beranda)')
                            ->image()
                            ->disk('public')
                            ->directory('products/cutouts')
                            // Setelah image() (yang mengisi image/*) supaya hanya
                            // PNG & WebP — format yang mendukung transparansi.
                            ->acceptedFileTypes(['image/png', 'image/webp'])
                            ->maxSize(5120)
                            ->helperText("PNG/WebP berlatar transparan. Produk hanya tampil di carousel beranda kalau 'Tampilkan di beranda' aktif DAN foto ini sudah diisi.")
                            ->columnSpanFull(),
                        TextInput::make('home_scale')
                            ->label('Skala di carousel (%)')
                            ->required()
                            ->numeric()
                            ->integer()
                            ->default(100)
                            ->minValue(50)
                            ->maxValue(100)
                            ->suffix('%')
                            ->helperText('Kecilkan untuk produk berukuran kecil (topi, sandal).'),
                    ]),
            ]);
    }
}
