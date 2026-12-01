import { useLayoutEffect, useRef } from "react";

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

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
      .then(([gsapModule, scrollTriggerModule]) => {
        if (disposed) return;

        const gsap = gsapModule.gsap;
        gsap.registerPlugin(scrollTriggerModule.ScrollTrigger);
        media = gsap.matchMedia();
        media.add("(prefers-reduced-motion: no-preference)", () => {
          const words = root.querySelectorAll("[data-word-reveal]");

          // Kata disembunyikan lebih dulu. Tanpa ini, judul di bawah lipatan
          // tampil utuh sampai trigger tercapai lalu melompat hilang sebelum
          // animasi mulai, sehingga reveal per kata terlihat berkedip.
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
        if (!disposed) console.error("Gagal memuat animasi judul:", error);
      });

    return () => {
      disposed = true;
      media?.revert();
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
