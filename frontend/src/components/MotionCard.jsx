import { motion, useReducedMotion } from "motion/react";

const motionElements = {
  article: motion.article,
  div: motion.div,
  li: motion.li,
};

// Durasi masuk dipakai saat card pertama kali terlihat; hover punya pegas
// sendiri supaya tetap responsif.
const enterTransition = { duration: 0.45, ease: "easeOut" };
const hoverTransition = { type: "spring", stiffness: 420, damping: 30, mass: 0.6 };
const hoverOffset = -4;
const enterOffset = 16;
// Jeda stagger dibatasi supaya daftar panjang tidak menumpuk animasi.
const maxDelay = 0.24;

// Entrance ditangani motion lewat whileInView, bukan state React, sehingga
// kartu yang masuk viewport tidak memicu render ulang: lebih ringan saat
// menggulir di perangkat lambat. Delay sengaja tidak menempel pada hover:
// whileHover membawa transisinya sendiri.
function MotionCard({ as = "div", delay = 0, children, ...props }) {
  const prefersReducedMotion = useReducedMotion();
  const MotionElement = motionElements[as];

  return (
    <MotionElement
      {...props}
      initial={prefersReducedMotion ? false : { opacity: 0, y: enterOffset }}
      whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      whileHover={
        prefersReducedMotion
          ? undefined
          : { y: hoverOffset, transition: hoverTransition }
      }
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { ...enterTransition, delay: Math.min(delay, maxDelay) }
      }
    >
      {children}
    </MotionElement>
  );
}

export default MotionCard;
