import { useLayoutEffect, useRef } from "react";
import { loadGsap } from "../lib/gsap";

function ScrollWordReveal({ children }) {
  const rootRef = useRef(null);
  const text = typeof children === "string" ? children : null;
  const segments = text?.match(/\s+|\S+/g) ?? [];

  useLayoutEffect(() => {
    if (!rootRef.current || !text) return undefined;

    const root = rootRef.current;
    const trigger = root.closest("h1, h2, h3, h4, h5, h6") || root;
    let disposed = false;
    let media;

    // Kata disembunyikan sekarang, sebelum paint. Kalau menunggu chunk GSAP
    // selesai dimuat, judul sempat tampil utuh lalu berkedip hilang dan
    // muncul kembali; di koneksi lambat jeda itu terlihat jelas.
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const words = root.querySelectorAll("[data-word-reveal]");
    const hideWords = () => {
      words.forEach((word) => {
        word.style.opacity = "0";
      });
    };
    const showWords = () => {
      words.forEach((word) => {
        word.style.removeProperty("opacity");
      });
    };

    if (!prefersReducedMotion) hideWords();

    // Pengguna boleh mengubah setelan gerak saat halaman terbuka; judul yang
    // sudah disembunyikan ini harus langsung tampil kembali.
    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    let restoreFrame;
    const handleReducedMotionChange = (event) => {
      if (!event.matches) return;
      // Ditunda satu frame: GSAP mengembalikan nilai awalnya lebih dulu, jadi
      // pemulihan setelah itu baru benar-benar membuat judul terlihat.
      restoreFrame = window.requestAnimationFrame(showWords);
    };
    reducedMotionQuery.addEventListener("change", handleReducedMotionChange);

    loadGsap()
      .then(({ gsap }) => {
        if (disposed) return;

        media = gsap.matchMedia();
        media.add("(prefers-reduced-motion: no-preference)", () => {
          // Posisi awal ditulis lewat GSAP supaya nilainya tercatat dan bisa
          // dipulihkan saat cleanup. Opacity sudah 0 dari sebelum paint.
          gsap.set(words, { yPercent: 110, opacity: 0 });
          gsap.to(words, {
            yPercent: 0,
            opacity: 1,
            duration: 0.65,
            ease: "power3.out",
            stagger: 0.045,
            scrollTrigger: {
              trigger,
              start: "top 88%",
              once: true,
            },
          });
        });
      })
      .catch((error) => {
        // GSAP gagal dimuat: jangan biarkan judul tetap tersembunyi.
        showWords();
        if (!disposed) console.error("Gagal memuat animasi judul:", error);
      });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(restoreFrame);
      reducedMotionQuery.removeEventListener("change", handleReducedMotionChange);
      media?.revert();
      showWords();
    };
  }, [text]);

  if (!text) return <span>{children}</span>;

  return (
    <span ref={rootRef}>
      {segments.map((segment, index) =>
        /^\s+$/.test(segment) ? (
          segment
        ) : (
          <span className="word-reveal-mask" key={index}>
            <span className="word-reveal-word" data-word-reveal>
              {segment}
            </span>
          </span>
        ),
      )}
    </span>
  );
}

export default ScrollWordReveal;
