# Portfolio — Design System (MASTER)

Source of truth. Dihasilkan dari **UI UX Pro Max** (`--design-system "creative developer portfolio minimal editorial"` + `--domain product` / `landing` / `ux` / `gsap`).
Semua halaman memakai file ini; override per-halaman diletakkan di `pages/<nama>.md`.

---

## 1. Pattern

**Portfolio Grid** (`portfolio-grid`) + hero bertipe *display-word* (layout mengacu pada referensi gambar: satu kata raksasa, meta tipis, ikon sosial kiri, tautan kanan).

Section order:

1. **Hero** — satu kata display raksasa **PORTFOLIO** sebagai fokus utama, baris meta di bawahnya ("Creative Portfolio Presentation" / "Presented by …"), ikon sosial di kiri bawah, tautan "Hey! I'm on Behance" di kanan bawah. Tidak ada headline, paragraf, CTA, atau statistik di hero.
2. **Selected Work** — grid proyek (2 kolom desktop, 1 kolom mobile), filter kategori
3. **About / Philosophy** — pendek, 3 poin kapabilitas + tools
4. **Experience** — timeline ringkas
5. **Contact** — CTA akhir yang tegas

- Primary CTA: kartu proyek (seluruh kartu bisa diklik) + CTA di footer.
- Color strategy: latar netral agar karya menonjol, teks hitam/putih, aksen minimal.

---

## 2. Style

**Brutalism (softened)** — raw, high contrast, border terlihat, sudut tajam, tipografi tebal, grid terlihat, blok besar.

- Keywords: raw, stark, high contrast, visible borders, asymmetric, editorial grid
- Mode: Light **dan** Dark didukung (dark bukan default, tapi lengkap)
- Performance: cost low · Accessibility risk **low** (syarat: kontras 4.5:1, keyboard, visible focus, reduced-motion)
- Avoid: template korporat generik, layout simetris membosankan, gradient ungu AI.

---

## 3. Color Tokens

Monochrome + satu aksen biru. Semua dipakai lewat CSS custom property, tidak ada hex di komponen.

| Token | Light | Dark | Peran |
|---|---|---|---|
| `--bg` | `#FAFAFA` | `#0A0A0B` | latar halaman |
| `--surface` | `#FFFFFF` | `#141417` | kartu / panel |
| `--fg` | `#09090B` | `#FAFAFA` | teks utama |
| `--muted` | `#E8ECF0` | `#1F1F24` | blok netral |
| `--muted-fg` | `#475569` | `#A1A1AA` | teks sekunder |
| `--border` | `#E4E4E7` | `#2A2A30` | garis / divider |
| `--accent` | `#2563EB` | `#3B82F6` | CTA, tautan, indikator |
| `--on-accent` | `#FFFFFF` | `#FFFFFF` | teks di atas aksen |
| `--danger` | `#DC2626` | `#EF4444` | error |
| `--ring` | `#2563EB` | `#3B82F6` | focus ring |

Kontras terverifikasi: `--fg` di `--bg` ≈ 19:1, `--muted-fg` di `--bg` ≈ 7.5:1, `--on-accent` di `--accent` ≈ 5.2:1 — semuanya ≥ 4.5:1.

---

## 4. Typography

**Archivo** (display/heading) / **Space Grotesk** (body & mono-ish label).

```css
@import url('https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700&display=swap');
```

| Peran | Font | Size (clamp) | Weight | Line-height | Tracking |
|---|---|---|---|---|---|
| Hero word | Archivo | `clamp(2rem, 14vw, 14rem)` | 800 | 0.86 | -0.035em |
| H2 | Archivo | `clamp(1.75rem, 4vw, 3rem)` | 700 | 1.05 | -0.02em |
| H3 | Archivo | `1.25rem` | 600 | 1.2 | -0.01em |
| Body | Space Grotesk | `1rem` (base 16px) | 400 | 1.6 | 0 |
| Label / eyebrow | Space Grotesk | `0.75rem` | 600 | 1 | 0.14em, UPPERCASE |
| Meta / caption | Space Grotesk | `0.8125rem` | 400 | 1.5 | 0 |

Aturan: ukuran body minimum 16px; ukuran teks minimum 12px hanya untuk label; ukuran huruf mengikuti `rem` agar tahan Dynamic Type.

---

## 5. Spacing & Layout

- Skala 4/8: `4 8 12 16 24 32 48 64 96 128`
- Container: `max-width: 1180px`, gutter `clamp(20px, 5vw, 64px)`
- Section rhythm: `padding-block: clamp(64px, 10vw, 128px)`
- Grid proyek: `repeat(auto-fit, minmax(min(100%, 380px), 1fr))`, gap 24px
- Breakpoint acuan: **375 / 768 / 1024 / 1440** px
- Tidak ada lebar tetap px yang menyebabkan scroll horizontal.

---

## 6. Effects & Motion

- Sudut `0px` (tajam), border `1px solid var(--border)`, tanpa soft shadow.
- Hover: `translateY(-4px)` + border berubah ke `--fg`, transisi **180ms** `cubic-bezier(.2,.8,.2,1)`.
- Scroll reveal: fade + `y: 12px`, **350ms**, `power1.out`, sekali jalan.
- Hero wordmark (TechText): intro `assemble` **2s** — grid sel tiap huruf terbang dari offset acak lalu menyatu menjadi glyph; setelah itu sweep otomatis, hover mengubah huruf menjadi dashed path, huruf bisa di-drag, klik memicu loncat pada huruf yang diklik (ripple ke huruf tetangga), dan specks beranimasi di sekitar selection frame.
- Header nav (GooeyNav): pill aktif berbentuk kapsul; saat item berganti, massa pill melebur menjadi partikel yang terbang dan diserap item tujuan (gooey metaball, WebGL2). Frame kaca `backdrop-blur`, tema mengikuti light/dark, dan di mobile panel berubah menjadi daftar vertikal full-width. Tanpa WebGL2, pill jatuh ke fallback CSS tanpa partikel.
- Opsi intro: `none` · `type` (huruf muncul satu per satu) · `assemble` (sel pixel menyatu) · `metrics` (garis metrik tumbuh + fill per band). `introDuration` mengatur durasi dalam detik.
- `prefers-reduced-motion: reduce` → semua reveal tampil final seketika, intro dilewati, tanpa transform.
- Tidak ada parallax, tidak ada SplitText pada paragraf panjang.

---

## 6b. Hero Layout Rules

- Hero setinggi `100svh`, tanpa gambar, `overflow: hidden` hanya sebagai pengaman.
- Kata hero **wajib satu baris dan di dalam container**: lebar "PORTFOLIO" di Archivo 800 = ~5.82em, sementara container mentok di 1180px dengan gutter 64px (konten 1052px) → batas atas `font-size` adalah 1052 / 5.82 ≈ 180px. Dipakai `clamp(2rem, 14vw, 11.2rem)`.
- `word-break: keep-all` dan `overflow-wrap: normal` supaya kata tidak pernah pecah.
- Kata hero duduk **tepat di atas garis meta** (jarak 16–32px dari garis), dan blok kata+meta dipusatkan vertikal oleh dua auto-margin; baris sosial tetap dekat dasar hero.
- Meta row dipisah garis 1px; di bawah 640px ia menumpuk vertikal dan rata kiri.
- Urutan baca DOM: kata → meta → sosial/tautan. Animasi masuk 700ms, dihapus total di `prefers-reduced-motion`.

## 7. Components

| Komponen | Spesifikasi |
|---|---|
| Tombol primer | bg `--fg`, teks `--bg`, tinggi 48px, padding 0 24px, radius 0 |
| Tombol sekunder | transparan, border `--border`, hover border `--fg` |
| Kartu proyek | `<a>` penuh, border 1px, gambar 4:3 (`aspect-ratio`), meta bar bawah dengan border-top |
| Chip filter | tinggi 36px, border 1px, aktif = bg `--fg` + teks `--bg`, `aria-pressed` |
| Tag / badge | 24px tinggi, `--muted` bg, label tetap utuh (`white-space: nowrap`), boleh wrap antar-chip |
| Ikon | SVG inline (Lucide-style, stroke 1.5px), ukuran 16/20/24 sebagai token; **tidak ada emoji** |
| Focus ring | `outline: 2px solid var(--ring); outline-offset: 3px` di semua elemen operable |

---

## 8. Accessibility Contract

- Kontras teks ≥ 4.5:1 di light **dan** dark (dicek terpisah).
- Touch target ≥ 44×44px; ikon kecil diberi padding hit area.
- Semua interaksi punya padanan keyboard; filter chip memakai `aria-pressed`, grid diumumkan lewat `aria-live`.
- Ikon dekoratif `aria-hidden="true"`; kontrol ikon punya `aria-label`.
- Tidak ada teks yang terpotong di 375px / zoom 200%.
- Skip-link ke konten utama.
- Warna bukan satu-satunya penanda state.

---

## 9. Pre-Delivery Checklist

- [x] Tanpa emoji sebagai ikon (SVG inline)
- [x] `cursor-pointer` pada semua elemen yang bisa diklik
- [x] Hover transition 150–300ms
- [x] Kontras light mode ≥ 4.5:1
- [x] Kontras dark mode dicek terpisah
- [x] Focus state terlihat untuk navigasi keyboard
- [x] `prefers-reduced-motion` dihormati
- [x] Responsif: 375 / 768 / 1024 / 1440
- [x] Tidak ada scroll horizontal
- [x] Semua gambar punya `alt` (dekoratif = `alt=""`)
