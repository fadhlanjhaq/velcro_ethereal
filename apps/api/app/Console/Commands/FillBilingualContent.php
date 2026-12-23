<?php

namespace App\Console\Commands;

use App\Models\Product;
use App\Models\SiteContent;
use App\Models\SiteContentItem;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Schema;
use Symfony\Component\Console\Formatter\OutputFormatter;
use Throwable;

/**
 * Pengisian awal konten bilingual (story produk + site content) dari
 * database/content/bilingual.json.
 *
 * - Tanpa opsi: DRY RUN, hanya membaca.
 * - --apply: menulis dalam satu transaksi; satu kegagalan = semua batal.
 *
 * Aman diulang: baris hanya ditulis kalau isinya masih sama dengan teks lama di
 * file data. Teks yang sudah diubah admin selalu dilewati, tidak ditimpa.
 */
class FillBilingualContent extends Command
{
    private const DATA_FILE = 'content/bilingual.json';

    private const WILL_FILL = 'AKAN DIISI';

    private const FILLED = 'DIISI';

    private const DONE = 'SUDAH';

    private const SKIPPED = 'DILEWATI';

    protected $signature = 'content:fill-bilingual
                            {--apply : Tulis perubahan ke database (tanpa opsi ini hanya dry run)}';

    protected $description = 'Isi story produk (ID/EN) dan versi Inggris site content; default dry run, --apply untuk menulis';

    /**
     * Hasil per baris; dicetak setelah transaksi selesai supaya status DIISI
     * tidak pernah tampil untuk perubahan yang ternyata dibatalkan.
     *
     * @var array<int, array{status: string, label: string, reason: ?string, changes: array<string, array{before: ?string, after: string}>}>
     */
    private array $results = [];

    public function handle(): int
    {
        $apply = (bool) $this->option('apply');

        // Tanpa kolom ini nilai EN terbaca kosong dan dry run akan menyesatkan.
        foreach (['products' => 'story_en', 'site_contents' => 'value_en'] as $table => $column) {
            if (! Schema::hasColumn($table, $column)) {
                $this->error("Kolom {$table}.{$column} belum ada. Jalankan migration dulu. Tidak ada yang ditulis.");

                return self::FAILURE;
            }
        }

        try {
            $data = json_decode(File::get(database_path(self::DATA_FILE)), true, 512, JSON_THROW_ON_ERROR);

            if ($apply) {
                DB::transaction(fn () => $this->process($data, true));
            } else {
                $this->process($data, false);
            }
        } catch (Throwable $e) {
            $this->error('Gagal: '.OutputFormatter::escape($e->getMessage()));
            $this->error('Tidak ada yang ditulis.');

            return self::FAILURE;
        }

        $this->report($apply);

        return self::SUCCESS;
    }

    /**
     * @param  array<string, array<int, array<string, string>>>  $data
     */
    private function process(array $data, bool $apply): void
    {
        foreach ($data['products'] as $entry) {
            $this->processProduct($entry, $apply);
        }

        foreach ($data['site_contents'] as $entry) {
            $this->processSiteContent($entry, $apply);
        }

        foreach ($data['site_content_items'] as $entry) {
            $this->processSiteContentItem($entry, $apply);
        }
    }

    /**
     * @param  array<string, string>  $entry  slug, old_story, story, story_en
     */
    private function processProduct(array $entry, bool $apply): void
    {
        $label = "produk {$entry['slug']}";

        $product = Product::query()
            ->where('slug', $entry['slug'])
            ->when($apply, fn ($query) => $query->lockForUpdate())
            ->first();

        if ($product === null) {
            $this->record(self::SKIPPED, $label, [], 'produk tidak ditemukan');

            return;
        }

        $changes = [
            'story' => ['before' => $product->story, 'after' => $entry['story']],
            'story_en' => ['before' => $product->story_en, 'after' => $entry['story_en']],
        ];

        $enDone = $this->same($product->story_en, $entry['story_en']);

        if ($enDone && $this->same($product->story, $entry['story'])) {
            $this->record(self::DONE, $label, $changes);

            return;
        }

        if (! $this->same($product->story, $entry['old_story'])) {
            $this->record(self::SKIPPED, $label, $changes, 'story sekarang berbeda dari teks lama');

            return;
        }

        if (! $enDone && ! $this->isBlank($product->story_en)) {
            $this->record(self::SKIPPED, $label, $changes, 'story_en sudah terisi teks lain');

            return;
        }

        if ($apply) {
            $product->story = $entry['story'];
            $product->story_en = $entry['story_en'];
            $product->saveOrFail();
        }

        $this->record($apply ? self::FILLED : self::WILL_FILL, $label, $changes);
    }

    /**
     * @param  array<string, string>  $entry  section, key, id, en
     */
    private function processSiteContent(array $entry, bool $apply): void
    {
        $label = "{$entry['section']}.{$entry['key']}";

        $content = SiteContent::query()
            ->where('section', $entry['section'])
            ->where('key', $entry['key'])
            ->when($apply, fn ($query) => $query->lockForUpdate())
            ->first();

        if ($content === null) {
            $this->record(self::SKIPPED, $label, [], 'baris tidak ditemukan');

            return;
        }

        if ($this->shouldFillEnglish($label, 'value_en', $content->value, $content->value_en, $entry, $apply) && $apply) {
            $content->value_en = $entry['en'];
            $content->saveOrFail();
        }
    }

    /**
     * Item repeater: hanya key "{field}_en" di dalam JSON `data` yang ditambah;
     * baris, urutan, dan key lain dibiarkan.
     *
     * @param  array<string, string>  $entry  section, group_key, match_key, match_value, field, id, en
     */
    private function processSiteContentItem(array $entry, bool $apply): void
    {
        $enField = "{$entry['field']}_en";
        $label = "{$entry['section']}.{$entry['group_key']} [{$entry['match_value']}]";

        $items = SiteContentItem::query()
            ->where('section', $entry['section'])
            ->where('group_key', $entry['group_key'])
            ->when($apply, fn ($query) => $query->lockForUpdate())
            ->get()
            ->filter(fn (SiteContentItem $item): bool => $this->same(
                $item->data[$entry['match_key']] ?? null,
                $entry['match_value'],
            ));

        if ($items->count() !== 1) {
            $this->record(self::SKIPPED, $label, [], $items->isEmpty()
                ? 'item tidak ditemukan'
                : "ada {$items->count()} item dengan {$entry['match_key']} yang sama");

            return;
        }

        /** @var SiteContentItem $item */
        $item = $items->first();
        $data = $item->data;

        if ($this->shouldFillEnglish($label, $enField, $data[$entry['field']] ?? null, $data[$enField] ?? null, $entry, $apply) && $apply) {
            $data[$enField] = $entry['en'];
            $item->data = $data;
            $item->saveOrFail();
        }
    }

    /**
     * Aturan bersama site content: isi EN hanya kalau masih kosong dan teks
     * Indonesia belum berubah. Mencatat hasilnya; true = perlu diisi.
     *
     * @param  array<string, string>  $entry
     */
    private function shouldFillEnglish(
        string $label,
        string $field,
        ?string $currentId,
        ?string $currentEn,
        array $entry,
        bool $apply,
    ): bool {
        $changes = [$field => ['before' => $currentEn, 'after' => $entry['en']]];

        if ($this->same($currentEn, $entry['en'])) {
            $this->record(self::DONE, $label, $changes);

            return false;
        }

        if (! $this->isBlank($currentEn)) {
            $this->record(self::SKIPPED, $label, $changes, 'versi EN sudah terisi teks lain');

            return false;
        }

        if (! $this->same($currentId, $entry['id'])) {
            $this->record(self::SKIPPED, $label, $changes, 'teks Indonesia sekarang berbeda dari teks lama');

            return false;
        }

        $this->record($apply ? self::FILLED : self::WILL_FILL, $label, $changes);

        return true;
    }

    /** Sama persis, kecuali beda CRLF/LF dan spasi di ujung. */
    private function same(?string $a, ?string $b): bool
    {
        return $this->normalize($a) === $this->normalize($b);
    }

    private function isBlank(?string $text): bool
    {
        return $this->normalize($text) === '';
    }

    private function normalize(?string $text): string
    {
        return trim(str_replace(["\r\n", "\r"], "\n", (string) $text));
    }

    /**
     * @param  array<string, array{before: ?string, after: string}>  $changes
     */
    private function record(string $status, string $label, array $changes, ?string $reason = null): void
    {
        $this->results[] = compact('status', 'label', 'reason', 'changes');
    }

    private function report(bool $apply): void
    {
        $this->info($apply ? 'MODE: APPLY' : 'MODE: DRY RUN (tidak menulis apa pun)');

        $totals = [
            ($apply ? self::FILLED : self::WILL_FILL) => 0,
            self::DONE => 0,
            self::SKIPPED => 0,
        ];

        foreach ($this->results as $result) {
            ['status' => $status, 'label' => $label, 'reason' => $reason, 'changes' => $changes] = $result;
            $totals[$status]++;

            $color = match ($status) {
                self::DONE => 'gray',
                self::SKIPPED => 'yellow',
                default => 'green',
            };

            $this->newLine();
            $this->line("<fg={$color}>{$status}</> ".OutputFormatter::escape(
                $label.($reason !== null ? " ({$reason})" : ''),
            ));

            foreach ($changes as $field => $change) {
                $this->line("  {$field}");
                $this->line('    sebelum: '.$this->display($change['before']));

                // Yang dilewati tidak berubah; teks dari file data tetap
                // ditampilkan supaya bisa dibandingkan.
                $this->line(match ($status) {
                    self::DONE => '    sesudah: (tidak berubah)',
                    self::SKIPPED => '    sesudah: (tidak berubah) — target: '.$this->display($change['after']),
                    default => '    sesudah: '.$this->display($change['after']),
                });
            }
        }

        $this->newLine();
        $this->info('TOTAL');

        foreach ($totals as $status => $count) {
            $this->line("  {$status}: {$count}");
        }

        if (! $apply) {
            $this->newLine();
            $this->comment('Belum ada yang ditulis. Jalankan lagi dengan --apply untuk menyimpan.');
        }
    }

    /** Teks satu baris untuk terminal; baris baru ditampilkan sebagai ⏎. */
    private function display(?string $text): string
    {
        return $this->isBlank($text)
            ? '(kosong)'
            : OutputFormatter::escape(str_replace("\n", ' ⏎ ', $this->normalize($text)));
    }
}
