import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import LenisContext from "./LenisContext";
import LenisScrollSync from "./LenisScrollSync";
import { loadGsap } from "../lib/gsap";

function LenisProvider({ children }) {
  const { pathname } = useLocation();
  const [lenis, setLenis] = useState();
  // Panel admin tidak pernah memakai smooth scroll: daftar dan formulir di sana
  // cukup memakai scroll bawaan browser.
  const isPublicRoute = !pathname.startsWith("/admin");

  // Smooth scroll hanya untuk perangkat berpenunjuk presisi. Di layar sentuh
  // gulir native sudah mulus, dan loop Lenis yang berjalan tiap frame hanya
  // menambah beban CPU. Pengguna yang meminta gerak minimal juga tidak
  // membutuhkan smoothing.
  const needsSmoothScroll = () =>
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  useEffect(() => {
    setLenis(undefined);
    if (!isPublicRoute || !needsSmoothScroll()) return undefined;

    let active = true;
    let instance;

    // gsap dimuat lebih dulu supaya permintaan frame Lenis langsung punya
    // pemilik. Frame-nya dijalankan oleh LenisScrollSync lewat ticker GSAP,
    // jadi autoRaf dimatikan agar tidak ada dua loop yang saling menarik.
    Promise.all([import("lenis"), loadGsap()])
      .then(([lenisModule]) => {
        if (!active) return;
        instance = new lenisModule.default({
          autoRaf: false,
          allowNestedScroll: true,
          respectReducedMotion: true,
        });
        setLenis(instance);
      })
      .catch((error) => {
        if (!active) return;
        console.error("Gagal memuat Lenis:", error);
        setLenis(null);
      });

    return () => {
      active = false;
      instance?.destroy();
    };
  }, [isPublicRoute]);

  return (
    <LenisContext.Provider value={lenis}>
      {children}
      {lenis && <LenisScrollSync lenis={lenis} />}
    </LenisContext.Provider>
  );
}

export default LenisProvider;
