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

    // Hanya elemen yang belum terlihat saat mount yang dianimasikan. Elemen di
    // layar pertama sudah ditangani transisi mount PageMain; menundanya membuat
    // header sempat tampil utuh lalu berkedip hilang ketika chunk GSAP selesai
    // dimuat. Elemen di bawah lipatan disembunyikan sekarang, sebelum paint,
    // supaya tidak ada kedipan saat pengguna menggulir lebih dulu.
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const targets = Array.from(root.querySelectorAll("[data-reveal]")).filter(
      (target) => target.getBoundingClientRect().top >= window.innerHeight,
    );

    if (!prefersReducedMotion) {
      targets.forEach((target) => {
        target.style.opacity = "0";
      });
    }

    const showTargets = () => {
      targets.forEach((target) => {
        target.style.removeProperty("opacity");
      });
    };

    if (!targets.length) return undefined;

    // Pengguna boleh mengubah setelan gerak saat halaman terbuka; konten yang
    // sudah disembunyikan ini harus langsung tampil kembali.
    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    let restoreFrame;
    const handleReducedMotionChange = (event) => {
      if (!event.matches) return;
      // Ditunda satu frame: GSAP mengembalikan nilai awalnya lebih dulu, jadi
      // pemulihan setelah itu baru benar-benar membuat section terlihat.
      restoreFrame = window.requestAnimationFrame(showTargets);
    };
    reducedMotionQuery.addEventListener("change", handleReducedMotionChange);

    loadGsap()
      .then(({ gsap }) => {
        if (disposed) return;

        context = gsap.context(() => {
          gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
            // Posisi dan opacity awal ditulis ulang lewat GSAP supaya nilai
            // awalnya tercatat dan bisa dipulihkan saat cleanup.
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
        // GSAP gagal dimuat: jangan biarkan konten tetap tersembunyi.
        showTargets();
        if (!disposed) console.error("Gagal memuat animasi section:", error);
      });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(restoreFrame);
      reducedMotionQuery.removeEventListener("change", handleReducedMotionChange);
      context?.revert();
      showTargets();
    };
  }, [duration, stagger, distance, start]);

  return ref;
}

// Penanda untuk elemen yang direveal GSAP. Dipisah supaya penulisan atribut
// tetap konsisten di semua halaman publik.
export const revealAttr = { "data-reveal": "" };

export default useScrollReveal;
