<?php

namespace App\Filament\Pages;

use App\Models\SiteContent;
use App\Models\SiteContentItem;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Filament\Schemas\Components\Actions;
use Filament\Schemas\Components\Component;
use Filament\Schemas\Components\EmbeddedSchema;
use Filament\Schemas\Components\Form;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

/**
 * Editor konten landing page (5 section) dalam satu halaman bertab.
 *
 * Dua tabel di belakangnya: `site_contents` untuk field skalar (updateOrCreate
 * per section+key supaya id-nya stabil) dan `site_content_items` untuk konten
 * berulang/repeater (dihapus per grup lalu di-insert ulang, supaya urutan hasil
 * reorder di repeater persis tercermin di sort_order).
 *
 * Nama class sengaja "ManageSiteContent", bukan "SiteContent", supaya tidak
 * bentrok dengan model App\Models\SiteContent yang dipakai di file yang sama.
 */
class ManageSiteContent extends Page
{
    protected string $view = 'filament.pages.manage-site-content';

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedDocumentText;

    protected static ?string $navigationLabel = 'Site Content';

    protected static ?string $title = 'Site Content';

    /**
     * Tipe tiap field skalar per section — dipakai saat menulis kolom `type`
     * di site_contents, dan sekaligus jadi daftar key yang boleh disimpan
     * (state form di luar daftar ini diabaikan).
     *
     * @var array<string, array<string, string>>
     */
    private const CONTENT_TYPES = [
        'hero' => [
            'eyebrow' => 'text',
            'headline_upright' => 'text',
            'headline_italic' => 'text',
            'tagline' => 'text',
            'scroll_cue' => 'text',
            'video_url' => 'video',
            'poster_image' => 'image',
        ],
        'brand_story' => [
            'eyebrow' => 'text',
            'heading' => 'text',
        ],
        'craftsmanship' => [
            'eyebrow' => 'text',
            'heading' => 'text',
            'body' => 'richtext',
        ],
        'closing_cta' => [
            'eyebrow' => 'text',
            'heading' => 'text',
            'secondary_line' => 'text',
            'cta_label' => 'text',
            'cta_href' => 'url',
        ],
        'contact' => [
            'address' => 'richtext',
            'email' => 'text',
            'phone' => 'text',
            'whatsapp_number' => 'text',
            'whatsapp_message' => 'text',
            'maps_url' => 'url',
        ],
    ];

    /**
     * Field skalar yang punya versi Inggris opsional (kolom `value_en`; di form
     * bernama "{key}_en"). Nama brand, alamat, email, telepon, dan URL sengaja
     * tidak ada di sini. Untuk repeater, versi Inggris adalah field biasa di
     * dalam `data` (title_en, body_en, label_en).
     *
     * @var array<string, array<int, string>>
     */
    private const TRANSLATABLE = [
        'hero' => ['eyebrow', 'tagline', 'scroll_cue'],
        'brand_story' => ['eyebrow', 'heading'],
        'craftsmanship' => ['eyebrow', 'heading', 'body'],
        'closing_cta' => ['eyebrow', 'heading', 'secondary_line', 'cta_label'],
        'contact' => ['whatsapp_message'],
    ];

    /**
     * Grup repeater: state path di form => [section, group_key].
     *
     * @var array<string, array{0: string, 1: string}>
     */
    private const ITEM_GROUPS = [
        'announcement_bar.items' => ['announcement_bar', 'announcement_items'],
        'brand_story.pillars' => ['brand_story', 'pillars'],
        'craftsmanship.images' => ['craftsmanship', 'craftsmanship_images'],
        'contact.social_links' => ['contact', 'social_links'],
    ];

    /**
     * Platform social link yang didukung. Sengaja daftar tertutup: ikonnya
     * dipetakan manual per platform di frontend, jadi nilai di luar daftar ini
     * akan tampil tanpa ikon.
     *
     * @var array<string, string>
     */
    private const SOCIAL_PLATFORMS = [
        'instagram' => 'Instagram',
        'whatsapp' => 'WhatsApp',
        'shopee' => 'Shopee',
        'tiktok' => 'TikTok',
    ];

    /**
     * @var array<string, mixed>|null
     */
    public ?array $data = [];

    public function mount(): void
    {
        $this->form->fill($this->loadFormData());
    }

    /**
     * @return array<string, mixed>
     */
    private function loadFormData(): array
    {
        $data = [];

        foreach (self::CONTENT_TYPES as $section => $keys) {
            $stored = SiteContent::where('section', $section)
                ->get()
                ->keyBy('key');

            foreach (array_keys($keys) as $key) {
                $data[$section][$key] = $stored->get($key)?->value;
            }

            foreach (self::TRANSLATABLE[$section] ?? [] as $key) {
                $data[$section]["{$key}_en"] = $stored->get($key)?->value_en;
            }
        }

        foreach (self::ITEM_GROUPS as $statePath => [$section, $groupKey]) {
            $items = SiteContentItem::where('section', $section)
                ->where('group_key', $groupKey)
                ->orderBy('sort_order')
                ->pluck('data')
                ->all();

            data_set($data, $statePath, $items);
        }

        return $data;
    }

    public function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Tabs::make('Sections')
                    ->tabs([
                        $this->heroTab(),
                        $this->announcementBarTab(),
                        $this->brandStoryTab(),
                        $this->craftsmanshipTab(),
                        $this->closingCtaTab(),
                        $this->contactTab(),
                    ])
                    ->columnSpanFull(),
            ])
            ->statePath('data');
    }

    /**
     * Kelompok field Inggris di bawah tiap tab — tertutup secara default supaya
     * tidak mengganggu pengisian utama.
     *
     * @param  array<int, Component>  $fields
     */
    private function englishSection(array $fields): Section
    {
        return Section::make('Versi Inggris (opsional)')
            ->description('Tampil saat pengunjung memilih bahasa Inggris. Kosongkan untuk memakai teks Indonesia.')
            ->collapsed()
            ->columnSpanFull()
            ->schema($fields);
    }

    /**
     * Seeder menyimpan aset statis frontend ("/videos/…", "/images/…") yang
     * tidak ada di disk 'public'. Dengan pengecekan file bawaan, FileUpload
     * membuang path seperti itu saat form dibuka, sehingga menekan Simpan akan
     * menghapusnya. Untuk path statis / URL absolut pengecekan dimatikan supaya
     * nilainya bertahan; file hasil upload tetap dicek seperti biasa.
     */
    private static function fetchInfoUnlessStatic(FileUpload $component): bool
    {
        foreach (Arr::wrap($component->getRawState()) as $file) {
            if (is_string($file) && preg_match('#^(/|https?://)#', $file) === 1) {
                return false;
            }
        }

        return true;
    }

    private function heroTab(): Tab
    {
        return Tab::make('Hero')
            ->schema([
                TextInput::make('hero.eyebrow')
                    ->label('Eyebrow')
                    ->required()
                    ->maxLength(255),
                TextInput::make('hero.headline_upright')
                    ->label('Headline — baris tegak')
                    ->required()
                    ->maxLength(255),
                TextInput::make('hero.headline_italic')
                    ->label('Headline — baris italic')
                    ->required()
                    ->maxLength(255),
                TextInput::make('hero.tagline')
                    ->label('Tagline')
                    ->required()
                    ->maxLength(255),
                TextInput::make('hero.scroll_cue')
                    ->label('Teks scroll cue')
                    ->required()
                    ->maxLength(255),
                FileUpload::make('hero.video_url')
                    ->label('Video background')
                    ->disk('public')
                    ->fetchFileInformation(self::fetchInfoUnlessStatic(...))
                    ->directory('site-content/hero')
                    ->acceptedFileTypes(['video/mp4'])
                    ->maxSize(8192)
                    ->helperText('MP4, maksimal 8MB.')
                    ->columnSpanFull(),
                FileUpload::make('hero.poster_image')
                    ->label('Poster (fallback sebelum video jalan)')
                    ->image()
                    ->disk('public')
                    ->fetchFileInformation(self::fetchInfoUnlessStatic(...))
                    ->directory('site-content/hero')
                    ->acceptedFileTypes(['image/jpeg', 'image/png', 'image/webp'])
                    ->maxSize(5120)
                    ->columnSpanFull(),
                $this->englishSection([
                        TextInput::make('hero.eyebrow_en')->label('Eyebrow (Inggris, opsional)')->maxLength(255),
                        TextInput::make('hero.tagline_en')->label('Tagline (Inggris, opsional)')->maxLength(255),
                        TextInput::make('hero.scroll_cue_en')->label('Teks scroll cue (Inggris, opsional)')->maxLength(255),
                ]),
            ]);
    }

    private function announcementBarTab(): Tab
    {
        return Tab::make('Announcement Bar')
            ->schema([
                Repeater::make('announcement_bar.items')
                    ->label('Item')
                    ->schema([
                        TextInput::make('text')
                            ->label('Teks')
                            ->required()
                            ->maxLength(255),
                    ])
                    ->minItems(1)
                    ->reorderable()
                    ->collapsible()
                    ->itemLabel(fn (array $state): ?string => $state['text'] ?? null)
                    ->addActionLabel('Tambah item')
                    ->columnSpanFull(),
            ]);
    }

    private function brandStoryTab(): Tab
    {
        return Tab::make('Filosofi')
            ->schema([
                TextInput::make('brand_story.eyebrow')
                    ->label('Eyebrow')
                    ->required()
                    ->maxLength(255),
                TextInput::make('brand_story.heading')
                    ->label('Heading')
                    ->required()
                    ->maxLength(255),
                Repeater::make('brand_story.pillars')
                    ->label('Pilar')
                    // Nomor urut ("01", "02", ...) sengaja tidak jadi field:
                    // di-derive dari urutan repeater ini saat render.
                    ->schema([
                        TextInput::make('title')
                            ->label('Judul')
                            ->required()
                            ->maxLength(255),
                        Textarea::make('body')
                            ->label('Isi')
                            ->required()
                            ->rows(3),
                        TextInput::make('title_en')
                            ->label('Judul (Inggris, opsional)')
                            ->maxLength(255),
                        Textarea::make('body_en')
                            ->label('Isi (Inggris, opsional)')
                            ->rows(3),
                    ])
                    ->minItems(1)
                    ->reorderable()
                    ->collapsible()
                    ->itemLabel(fn (array $state): ?string => $state['title'] ?? null)
                    ->addActionLabel('Tambah pilar')
                    ->columnSpanFull(),
                $this->englishSection([
                        TextInput::make('brand_story.eyebrow_en')->label('Eyebrow (Inggris, opsional)')->maxLength(255),
                        TextInput::make('brand_story.heading_en')->label('Heading (Inggris, opsional)')->maxLength(255),
                ]),
            ]);
    }

    private function craftsmanshipTab(): Tab
    {
        return Tab::make('Craftsmanship')
            ->schema([
                TextInput::make('craftsmanship.eyebrow')
                    ->label('Eyebrow')
                    ->required()
                    ->maxLength(255),
                TextInput::make('craftsmanship.heading')
                    ->label('Heading')
                    ->required()
                    ->maxLength(255),
                Textarea::make('craftsmanship.body')
                    ->label('Paragraf')
                    ->required()
                    ->rows(5)
                    ->columnSpanFull(),
                Repeater::make('craftsmanship.images')
                    ->label('Gambar')
                    ->schema([
                        FileUpload::make('url')
                            ->label('Gambar')
                            ->image()
                            ->disk('public')
                            ->fetchFileInformation(self::fetchInfoUnlessStatic(...))
                            ->directory('site-content/craftsmanship')
                            ->acceptedFileTypes(['image/jpeg', 'image/png', 'image/webp'])
                            ->maxSize(5120)
                            ->required()
                            ->columnSpanFull(),
                        TextInput::make('parallax_speed')
                            ->label('Kecepatan parallax')
                            ->numeric()
                            ->integer()
                            ->minValue(0)
                            ->maxValue(50)
                            ->required()
                            ->helperText('Nilai data-parallax di komponen (mis. 7 = mood, 4 = tekstur).'),
                        Select::make('role')
                            ->label('Peran')
                            ->options([
                                'mood' => 'Mood (kolom besar)',
                                'texture' => 'Texture (inset kecil)',
                            ])
                            ->required(),
                    ])
                    ->minItems(1)
                    ->reorderable()
                    ->collapsible()
                    ->itemLabel(fn (array $state): ?string => $state['role'] ?? null)
                    ->addActionLabel('Tambah gambar')
                    ->columnSpanFull(),
                $this->englishSection([
                        TextInput::make('craftsmanship.eyebrow_en')->label('Eyebrow (Inggris, opsional)')->maxLength(255),
                        TextInput::make('craftsmanship.heading_en')->label('Heading (Inggris, opsional)')->maxLength(255),
                        Textarea::make('craftsmanship.body_en')->label('Paragraf (Inggris, opsional)')->rows(5),
                ]),
            ]);
    }

    private function closingCtaTab(): Tab
    {
        return Tab::make('Closing CTA')
            ->schema([
                TextInput::make('closing_cta.eyebrow')
                    ->label('Eyebrow')
                    ->required()
                    ->maxLength(255),
                TextInput::make('closing_cta.heading')
                    ->label('Heading')
                    ->required()
                    ->maxLength(255),
                Textarea::make('closing_cta.secondary_line')
                    ->label('Baris pendukung')
                    ->required()
                    ->rows(2)
                    ->columnSpanFull(),
                TextInput::make('closing_cta.cta_label')
                    ->label('Label tombol')
                    ->required()
                    ->maxLength(255),
                TextInput::make('closing_cta.cta_href')
                    ->label('Tujuan tombol')
                    ->required()
                    ->maxLength(255)
                    // Boleh path internal ("/shop") atau URL absolut.
                    ->rule('regex:/^(https?:\/\/\S+|\/\S*)$/')
                    ->validationMessages([
                        'regex' => 'Harus berupa path internal (mis. /shop) atau URL lengkap (https://...).',
                    ]),
                $this->englishSection([
                        TextInput::make('closing_cta.eyebrow_en')->label('Eyebrow (Inggris, opsional)')->maxLength(255),
                        TextInput::make('closing_cta.heading_en')->label('Heading (Inggris, opsional)')->maxLength(255),
                        Textarea::make('closing_cta.secondary_line_en')->label('Baris pendukung (Inggris, opsional)')->rows(2),
                        TextInput::make('closing_cta.cta_label_en')->label('Label tombol (Inggris, opsional)')->maxLength(255),
                ]),
            ]);
    }

    private function contactTab(): Tab
    {
        return Tab::make('Kontak')
            ->schema([
                Textarea::make('contact.address')
                    ->label('Alamat')
                    ->rows(3)
                    ->columnSpanFull(),
                TextInput::make('contact.email')
                    ->label('Email')
                    ->email()
                    ->maxLength(255),
                TextInput::make('contact.phone')
                    ->label('Telepon')
                    ->tel()
                    ->maxLength(255),
                TextInput::make('contact.whatsapp_number')
                    ->label('Nomor WhatsApp')
                    ->maxLength(20)
                    // Format internasional tanpa "+" atau spasi, mis.
                    // 628131453336 — dipakai merakit URL wa.me di frontend.
                    ->rule('regex:/^[0-9]+$/')
                    ->validationMessages([
                        'regex' => 'Hanya angka, format internasional tanpa "+" (mis. 628131453336).',
                    ])
                    ->helperText('Hanya angka, diawali kode negara. Kosongkan untuk menyembunyikan tombol WhatsApp melayang.'),
                TextInput::make('contact.maps_url')
                    ->label('Link Google Maps')
                    ->url()
                    ->maxLength(255),
                Textarea::make('contact.whatsapp_message')
                    ->label('Pesan awal WhatsApp')
                    ->rows(2)
                    ->helperText('Terisi otomatis di chat saat pengunjung menekan tombol WhatsApp.')
                    ->columnSpanFull(),
                Repeater::make('contact.social_links')
                    ->label('Social link')
                    ->schema([
                        Select::make('platform')
                            ->label('Platform')
                            ->options(self::SOCIAL_PLATFORMS)
                            ->required(),
                        TextInput::make('label')
                            ->label('Label')
                            ->required()
                            ->maxLength(255),
                        TextInput::make('label_en')
                            ->label('Label (Inggris, opsional)')
                            ->maxLength(255),
                        TextInput::make('url')
                            ->label('URL')
                            ->url()
                            ->required()
                            ->maxLength(255)
                            ->columnSpanFull(),
                    ])
                    ->reorderable()
                    ->collapsible()
                    ->itemLabel(fn (array $state): ?string => $state['label'] ?? null)
                    ->addActionLabel('Tambah social link')
                    ->columnSpanFull(),
                $this->englishSection([
                        Textarea::make('contact.whatsapp_message_en')->label('Pesan awal WhatsApp (Inggris, opsional)')->rows(2),
                ]),
            ]);
    }

    public function save(): void
    {
        $data = $this->form->getState();

        DB::transaction(function () use ($data): void {
            foreach (self::CONTENT_TYPES as $section => $keys) {
                foreach ($keys as $key => $type) {
                    // Field yang tidak ikut terkirim form ≠ field yang
                    // dikosongkan admin: jangan menimpa data yang sudah ada.
                    if (! Arr::has($data, "{$section}.{$key}")) {
                        continue;
                    }

                    $values = ['value' => data_get($data, "{$section}.{$key}"), 'type' => $type];

                    if (
                        in_array($key, self::TRANSLATABLE[$section] ?? [], true)
                        && Arr::has($data, "{$section}.{$key}_en")
                    ) {
                        $values['value_en'] = data_get($data, "{$section}.{$key}_en");
                    }

                    SiteContent::updateOrCreate(['section' => $section, 'key' => $key], $values);
                }
            }

            foreach (self::ITEM_GROUPS as $statePath => [$section, $groupKey]) {
                // Sama seperti di atas: grup yang tidak terkirim tidak dihapus.
                if (! Arr::has($data, $statePath)) {
                    continue;
                }

                SiteContentItem::where('section', $section)
                    ->where('group_key', $groupKey)
                    ->delete();

                foreach (array_values(data_get($data, $statePath) ?? []) as $sortOrder => $item) {
                    if (array_key_exists('parallax_speed', $item)) {
                        $item['parallax_speed'] = (int) $item['parallax_speed'];
                    }

                    SiteContentItem::create([
                        'section' => $section,
                        'group_key' => $groupKey,
                        'sort_order' => $sortOrder,
                        'data' => $item,
                    ]);
                }
            }
        });

        Notification::make()
            ->success()
            ->title('Konten tersimpan')
            ->send();
    }

    public function content(Schema $schema): Schema
    {
        return $schema
            ->components([
                Form::make([EmbeddedSchema::make('form')])
                    ->id('form')
                    ->livewireSubmitHandler('save')
                    ->footer([
                        $this->getFormActionsContentComponent(),
                    ]),
            ]);
    }

    public function getFormActionsContentComponent(): Component
    {
        return Actions::make([
            Action::make('save')
                ->label('Simpan')
                ->submit('save')
                ->keyBindings(['mod+s']),
        ])
            ->alignment($this->getFormActionsAlignment())
            ->sticky($this->areFormActionsSticky())
            ->key('form-actions');
    }
}
