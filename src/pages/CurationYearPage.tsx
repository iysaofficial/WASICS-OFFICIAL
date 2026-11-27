import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ClipboardCheck, ExternalLink, FileText } from "lucide-react";
import { ambilBerkasKurasi, berkasTampil, type BerkasKurasi } from "@/lib/kurasiApi";

/**
 * Berkas kurasi satu edisi, dibaca langsung dari dasbor IYSA — pola yang sama
 * dengan isif.or.id/Curation/:tahun. Judul kartu = nama dokumen, nama berkas
 * kecil di bawahnya; berkas per kategori disembunyikan bila ada berkas
 * gabungannya (lihat lib/kurasiApi.ts).
 */
const CurationYearPage = () => {
  const { year = "" } = useParams();
  const [berkas, setBerkas] = useState<BerkasKurasi[] | null>(null);
  const [galat, setGalat] = useState(false);

  useEffect(() => {
    let batal = false;
    setBerkas(null);
    setGalat(false);
    ambilBerkasKurasi(year)
      .then((d) => {
        if (!batal) setBerkas(berkasTampil(d));
      })
      .catch(() => {
        if (!batal) setGalat(true);
      });
    return () => {
      batal = true;
    };
  }, [year]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container-custom pt-40 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary font-bold text-sm mb-6">
            <ClipboardCheck className="w-4 h-4" />
            <span>Curation Documents</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-4">
            Curation <span className="text-gradient">{year}</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Official curation documents of WASISC {year}.
          </p>
        </motion.div>

        <div className="max-w-6xl mx-auto">
          <Link
            to="/curation"
            className="inline-flex items-center gap-2 mb-6 text-sm font-bold text-primary hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Curation
          </Link>

          {berkas === null && !galat && <p className="text-muted-foreground py-10">Loading…</p>}
          {galat && (
            <p className="text-muted-foreground py-10">
              The document list could not be loaded. Please try again shortly.
            </p>
          )}
          {berkas !== null && berkas.length === 0 && (
            <p className="text-muted-foreground py-10">
              No documents have been published for this edition yet.
            </p>
          )}
          {berkas !== null && berkas.length > 0 && (
            <>
              <p className="text-muted-foreground text-sm font-medium mb-6">{berkas.length} documents</p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {berkas.map((f, i) => {
                  const isi = (
                    <>
                      <div className="flex items-start gap-4">
                        <div className="w-11 h-11 shrink-0 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                          <FileText size={22} />
                        </div>
                        <div className="min-w-0 flex-1">
                          {f.jenis === "dokumentasi" && (
                            <span className="inline-block mb-2 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[0.68rem] font-bold uppercase tracking-wider">
                              Documentation
                            </span>
                          )}
                          <h2 className="text-base font-bold text-foreground leading-snug mb-1.5">{f.slot}</h2>
                          {/* Nama berkas panjang tanpa spasi dan sering hanya beda di
                              ujungnya — dibungkus, bukan dipotong elipsis. */}
                          <p className="text-xs text-muted-foreground break-all leading-relaxed">{f.nama}</p>
                        </div>
                        {f.url && <ExternalLink className="w-4 h-4 shrink-0 text-muted-foreground group-hover:text-primary transition-colors" />}
                      </div>
                    </>
                  );
                  const kelas =
                    "group block p-5 rounded-2xl bg-card/60 backdrop-blur-xl border border-border/60 shadow-soft transition-all duration-200";
                  return f.url ? (
                    <a
                      key={i}
                      href={f.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${kelas} hover:border-primary/40 hover:-translate-y-0.5`}
                    >
                      {isi}
                    </a>
                  ) : (
                    <div key={i} className={kelas}>
                      {isi}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CurationYearPage;
