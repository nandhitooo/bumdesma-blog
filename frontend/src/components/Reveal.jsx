import { motion, useReducedMotion } from "motion/react";

const MotionDiv = motion.div;

// Varian motion bersama: blok muncul saat masuk viewport, hanya transform +
// opacity, dengan stagger lewat delay. Dimatikan saat pengguna meminta gerak
// minimal.
function Reveal({ delay = 0, className = "", children }) {
  const reduceMotion = useReducedMotion();

  return (
    <MotionDiv
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, ease: [0.32, 0.72, 0, 1], delay }}
    >
      {children}
    </MotionDiv>
  );
}

export default Reveal;
