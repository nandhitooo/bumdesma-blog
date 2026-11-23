import { motion, useReducedMotion } from "motion/react";

const motionElements = {
  article: motion.article,
  div: motion.div,
  li: motion.li,
};

function MotionCard({ as = "div", delay = 0, children, ...props }) {
  const prefersReducedMotion = useReducedMotion();
  const MotionElement = motionElements[as];

  return (
    <MotionElement
      {...props}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      whileInView={
        prefersReducedMotion ? undefined : { opacity: 1, y: 0 }
      }
      whileHover={prefersReducedMotion ? undefined : { y: -4 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.35,
        ease: "easeOut",
        delay: Math.min(delay, 0.24),
      }}
    >
      {children}
    </MotionElement>
  );
}

export default MotionCard;
