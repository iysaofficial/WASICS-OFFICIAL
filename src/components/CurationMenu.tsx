import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import { useTahunKurasi } from "@/hooks/use-tahun-kurasi";

/**
 * Menu Curation di navbar. Tahunnya tidak ditulis di sini: tiap edisi yang
 * berkas kurasinya terbit di dasbor IYSA ditambahkan sebagai "Curation <tahun>".
 * Selama belum ada (atau API tak terjangkau) menu ini tetap tautan biasa.
 */
const itemDropdown = (tahun: string[]) => [
  { name: "Overview", href: "/curation" },
  ...tahun.map((t) => ({ name: `Curation ${t}`, href: `/curation/${t}` })),
];

export const CurationMenuDesktop = () => {
  const tahun = useTahunKurasi();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const klikLuar = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", klikLuar);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", klikLuar);
      document.removeEventListener("keydown", esc);
    };
  }, []);

  if (!tahun || tahun.length === 0) {
    return (
      <Link
        to="/curation"
        className="text-muted-foreground hover:text-primary font-medium transition-colors duration-200"
      >
        Curation
      </Link>
    );
  }

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className={`flex items-center gap-1 font-medium transition-colors duration-200 cursor-pointer ${
          open ? "text-primary" : "text-muted-foreground hover:text-primary"
        }`}
        aria-haspopup="true"
        aria-expanded={open}
      >
        <span>Curation</span>
        <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute top-full left-0 pt-2 z-50 min-w-[170px]"
          >
            <div className="glass rounded-xl p-1.5 shadow-soft border border-border/80 bg-background/95 backdrop-blur-md flex flex-col gap-1">
              {itemDropdown(tahun).map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setOpen(false)}
                  className="px-3.5 py-2 rounded-lg text-sm font-medium text-foreground/80 hover:text-primary hover:bg-muted/80 transition-all duration-150 flex items-center"
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const CurationMenuMobile = ({ onNavigate }: { onNavigate: () => void }) => {
  const tahun = useTahunKurasi();
  const [open, setOpen] = useState(false);

  if (!tahun || tahun.length === 0) {
    return (
      <Link
        to="/curation"
        className="px-4 py-3 rounded-lg text-muted-foreground hover:text-primary hover:bg-muted font-medium transition-all"
        onClick={onNavigate}
      >
        Curation
      </Link>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="w-full flex items-center justify-between px-4 py-3 rounded-lg text-muted-foreground hover:text-primary hover:bg-muted font-medium transition-all"
      >
        <span>Curation</span>
        <ChevronDown
          className={`w-4 h-4 transition-transform duration-200 ${open ? "rotate-180 text-primary" : ""}`}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden pl-4 flex flex-col gap-1 mt-1"
          >
            {itemDropdown(tahun).map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="px-4 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-primary hover:bg-muted font-medium transition-all"
                onClick={() => {
                  setOpen(false);
                  onNavigate();
                }}
              >
                {item.name}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
