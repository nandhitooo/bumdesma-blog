// gsap dan ScrollTrigger dimuat sekali lalu dipakai bersama seluruh komponen
// publik. Panel admin tidak pernah mengimpor modul ini, jadi tidak ada animasi
// scroll di area admin.
let loader;

export function loadGsap() {
  if (!loader) {
    loader = Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
      .then(([gsapModule, scrollTriggerModule]) => {
        const gsap = gsapModule.gsap;
        const ScrollTrigger = scrollTriggerModule.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);
        return { gsap, ScrollTrigger };
      })
      .catch((error) => {
        // Muat ulang berikutnya boleh mencoba lagi, bukan menerima promise
        // gagal yang tersimpan selamanya.
        loader = undefined;
        throw error;
      });
  }

  return loader;
}
