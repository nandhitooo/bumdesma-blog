import { motion, useReducedMotion } from "motion/react";

const MotionMain = motion.main;

// Halaman publik masuk pelan saat dibuka. Hanya opacity supaya layout tidak
// bergeser, dan langsung tampil utuh saat pengguna meminta gerak minimal.
function PageMain({ className = "", children }) {
  const reduceMotion = useReducedMotion();

  return (
    <MotionMain
      id="main-content"
      tabIndex={-1}
      className={className}
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.45, ease: "easeOut" }}
    >
      {children}
    </MotionMain>
  );
}

export default PageMain;
