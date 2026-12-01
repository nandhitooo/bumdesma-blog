import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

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

function MotionCard({ as = "div", delay = 0, children, ...props }) {
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef(null);
  const inView = useInView(cardRef, { once: true, amount: 0.15 });
  const [entered, setEntered] = useState(false);
  const MotionElement = motionElements[as];
  const revealed = prefersReducedMotion === true || entered;

  // Jeda stagger dipasang sebagai timer, bukan sebagai delay transisi: kalau
  // delay menempel pada transisi, hover juga ikut menunggu dan card baru
  // terangkat ratusan milidetik setelah kursor masuk.
  useEffect(() => {
    if (!inView || prefersReducedMotion) return undefined;
    const timer = setTimeout(() => setEntered(true), Math.min(delay, 0.24) * 1000);
    return () => clearTimeout(timer);
  }, [inView, delay, prefersReducedMotion]);

  return (
    <MotionElement
      {...props}
      ref={cardRef}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
      whileHover={
        prefersReducedMotion
          ? undefined
          : { y: hoverOffset, transition: hoverTransition }
      }
      transition={prefersReducedMotion ? { duration: 0 } : enterTransition}
    >
      {children}
    </MotionElement>
  );
}

export default MotionCard;
