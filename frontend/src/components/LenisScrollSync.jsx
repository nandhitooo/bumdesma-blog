import { useEffect } from "react";

function LenisScrollSync({ lenis }) {
  useEffect(() => {
    let disposed = false;
    let scrollTrigger;
    const syncScroll = () => scrollTrigger?.update();
    lenis.on("scroll", syncScroll);

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
      .then(([gsapModule, scrollTriggerModule]) => {
        if (disposed) return;

        const gsap = gsapModule.gsap;
        scrollTrigger = scrollTriggerModule.ScrollTrigger;
        gsap.registerPlugin(scrollTrigger);
        scrollTrigger.refresh();
      })
      .catch((error) => {
        if (!disposed) {
          console.error("Gagal menyinkronkan Lenis dengan ScrollTrigger:", error);
        }
      });

    return () => {
      disposed = true;
      lenis.off("scroll", syncScroll);
    };
  }, [lenis]);

  return null;
}

export default LenisScrollSync;
