import { useEffect } from "react";
import { loadGsap } from "../lib/gsap";

// Lenis dan ScrollTrigger digerakkan oleh ticker GSAP yang sama, sehingga
// posisi trigger tidak pernah tertinggal satu frame dari posisi scroll.
function LenisScrollSync({ lenis }) {
  useEffect(() => {
    let disposed = false;
    let gsapRef;
    let scrollTriggerRef;
    let tick;
    let frame;

    const syncScroll = () => scrollTriggerRef?.update();
    lenis.on("scroll", syncScroll);

    // autoRaf Lenis dimatikan di LenisProvider, jadi permintaan frame datang
    // dari ticker di bawah. Bila gsap gagal dimuat, frame loop biasa dipakai
    // supaya smooth scroll tidak ikut berhenti.
    const startFallback = () => {
      const step = (time) => {
        if (disposed) return;
        lenis.raf(time);
        frame = window.requestAnimationFrame(step);
      };
      frame = window.requestAnimationFrame(step);
    };

    loadGsap()
      .then(({ gsap, ScrollTrigger }) => {
        if (disposed) return;

        gsapRef = gsap;
        scrollTriggerRef = ScrollTrigger;
        tick = (time) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        ScrollTrigger.refresh();
      })
      .catch((error) => {
        if (disposed) return;
        console.error("Gagal menyinkronkan Lenis dengan ScrollTrigger:", error);
        startFallback();
      });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      lenis.off("scroll", syncScroll);
      // Ticker pemiliknya GSAP dan dipakai bersama, jadi hanya fungsi Lenis
      // yang dilepas lalu lagSmoothing dikembalikan ke nilai bawaan.
      if (tick) gsapRef.ticker.remove(tick);
      if (tick) gsapRef.ticker.lagSmoothing(500, 33);
    };
  }, [lenis]);

  return null;
}

export default LenisScrollSync;
