import { useEffect, useState } from "react";
import { tahunBerkasTersimpan } from "@/lib/kurasiApi";

/**
 * Tahun edisi yang berkas kurasinya sudah terbit di dasbor IYSA. Edisi baru
 * muncul sendiri begitu berkasnya diterbitkan; kalau API tak terjangkau,
 * hasilnya kosong dan menu tetap berisi tautan Curation biasa.
 */
export function useTahunKurasi() {
  const [tahun, setTahun] = useState<string[] | null>(null);
  useEffect(() => {
    let batal = false;
    tahunBerkasTersimpan().then((t) => {
      if (!batal) setTahun(t);
    });
    return () => {
      batal = true;
    };
  }, []);
  return tahun;
}
