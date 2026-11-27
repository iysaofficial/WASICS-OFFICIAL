/**
 * Berkas kurasi dari API dasbor IYSA — pola yang sama dengan situs ISIF
 * (officialisif/src/lib/kurasiApi.js).
 *
 * Edisi ditunjuk dengan akronim + tahun, bukan id edisi: id berganti tiap
 * tahun, dan menanamkannya di situs berarti dua repositori harus disunting
 * berbarengan tiap edisi baru.
 */

const API = "https://api-dashboard.iysa.or.id/api/public/v1";
const SERI = "WASISC";

export type BerkasKurasi = {
  slot: string;
  jenis?: string;
  nama: string;
  url?: string | null;
  kategori?: string | null;
  diunggah?: string;
};

export type ButirKurasi = {
  nomor?: number;
  butir?: string;
  berkas?: BerkasKurasi[];
};

async function ambil(jalur: string) {
  const res = await fetch(`${API}/${SERI}${jalur}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  return json.data;
}

/** Edisi yang ada di dasbor, terbaru dulu: `[{tahun, nama, dipin}]`. */
export async function ambilEdisi(): Promise<{ tahun?: string | number }[]> {
  const d = await ambil("/edisi");
  return d?.edisi ?? [];
}

/**
 * Berkas kurasi satu edisi, dikelompokkan per butir. Yang keluar hanya slot
 * yang ditandai boleh disiarkan di dasbor.
 */
export async function ambilBerkasKurasi(tahun: string): Promise<ButirKurasi[]> {
  const d = await ambil(`?tahun=${encodeURIComponent(tahun)}&sections=berkas_kurasi`);
  const seksi = (d?.sections ?? []).find((s: { key?: string }) => s.key === "berkas_kurasi");
  return seksi?.isi ?? [];
}

/** Berkas yang berlaku untuk seluruh kategori, bukan satu kategori saja. */
const gabungan = (f: BerkasKurasi) => !f.kategori || f.kategori === "Semua";

/**
 * Daftar berkas yang ditampilkan: rata, tanpa butir, tanpa duplikat kategori.
 *
 * Sebagian dokumen terbit sekali per kategori lomba dan di sebelahnya ada satu
 * berkas gabungan yang mencakup semuanya; yang per kategori disembunyikan
 * supaya yang gabungan tidak tenggelam. Penyaringannya per SLOT: slot tanpa
 * berkas gabungan tetap menampilkan berkas per kategorinya, supaya tidak ada
 * dokumen yang jadi tak bisa diakses.
 */
export function berkasTampil(butir: ButirKurasi[]): BerkasKurasi[] {
  const perSlot = new Map<string, BerkasKurasi[]>();
  for (const b of butir ?? []) {
    for (const f of b.berkas ?? []) {
      if (!perSlot.has(f.slot)) perSlot.set(f.slot, []);
      perSlot.get(f.slot)!.push(f);
    }
  }
  const hasil: BerkasKurasi[] = [];
  for (const berkas of perSlot.values()) {
    const utama = berkas.filter(gabungan);
    hasil.push(...(utama.length > 0 ? utama : berkas));
  }
  return hasil;
}

/**
 * Tahun edisi yang BENAR-BENAR punya berkas terbit, terbaru dulu. Tombol baru
 * muncul setelah isinya dipastikan ada — tombol yang membuka halaman kosong
 * lebih buruk daripada tombol yang tidak ada.
 */
export async function ambilTahunBerkas(): Promise<string[]> {
  const semua = await ambilEdisi();
  const berisi: string[] = [];
  for (const e of semua) {
    if (!e.tahun) continue;
    const butir = await ambilBerkasKurasi(String(e.tahun)).catch(() => []);
    if (butir.length > 0) berisi.push(String(e.tahun));
  }
  return berisi;
}

/** Disimpan per muatan halaman supaya navbar dan halaman tidak mengambil ulang. */
let janjiTahun: Promise<string[]> | null = null;
export function tahunBerkasTersimpan(): Promise<string[]> {
  if (!janjiTahun) {
    janjiTahun = ambilTahunBerkas().catch(() => {
      janjiTahun = null;
      return [];
    });
  }
  return janjiTahun;
}
