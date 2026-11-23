import { useEffect, useState } from "react";
import LenisContext from "./LenisContext";
import LenisScrollSync from "./LenisScrollSync";

function LenisProvider({ children }) {
  const [lenis, setLenis] = useState();

  useEffect(() => {
    let active = true;
    let instance;

    import("lenis")
      .then(({ default: Lenis }) => {
        if (!active) return;
        instance = new Lenis({
          autoRaf: true,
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
  }, []);

  return (
    <LenisContext.Provider value={lenis}>
      {children}
      {lenis && <LenisScrollSync lenis={lenis} />}
    </LenisContext.Provider>
  );
}

export default LenisProvider;
