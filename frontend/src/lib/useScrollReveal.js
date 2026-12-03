import { useLayoutEffect, useRef } from "react";
import { loadGsap } from "./gsap";

// Reveal per section: setiap elemen bertanda data-reveal di dalam section
// dijalankan GSAP + ScrollTrigger dengan stagger. Hanya transform + opacity,
// dan efeknya dimatikan total saat pengguna meminta gerak minimal.
function useScrollReveal({
  stagger = 0.08,
  distance = 20,
  duration = 0.7,
  start = "top 85%",
} = {}) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return undefined;

    let disposed = false;
    let context;

    loadGsap()
      .then(({ gsap }) => {
        if (disposed) return;

        const targets = root.querySelectorAll("[data-reveal]");
        if (!targets.length) return;

        context = gsap.context(() => {
          gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
            // Elemen disembunyikan lebih dulu. Tanpa ini, section di bawah
            // lipatan tampil utuh sampai trigger tercapai lalu melompat hilang
            // sebelum animasi mulai, sehingga reveal terlihat berkedip.
            gsap.set(targets, { opacity: 0, y: distance });
            gsap.to(targets, {
              opacity: 1,
              y: 0,
              duration,
              ease: "power3.out",
              stagger,
              scrollTrigger: { trigger: root, start, once: true },
            });
          });
        }, root);
      })
      .catch((error) => {
        if (!disposed) console.error("Gagal memuat animasi section:", error);
      });

    return () => {
      disposed = true;
      context?.revert();
    };
  }, [duration, stagger, distance, start]);

  return ref;
}

// Penanda untuk elemen yang direveal GSAP. Dipisah supaya penulisan atribut
// tetap konsisten di semua halaman publik.
export const revealAttr = { "data-reveal": "" };

export default useScrollReveal;
