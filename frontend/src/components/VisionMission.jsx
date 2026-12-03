import { motion, useReducedMotion } from "motion/react";
import { useSiteContent } from "../lib/siteContent";
import ScrollWordReveal from "./ScrollWordReveal";

const MotionDiv = motion.div;

// Masuk pelan dengan massa: hanya transform + opacity supaya tetap ringan.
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

const VisionMission = () => {
  const { visionMission } = useSiteContent();
  const vision =
    typeof visionMission.vision === "string" ? visionMission.vision.trim() : "";
  const missions = Array.isArray(visionMission.missions)
    ? visionMission.missions.filter(
        (item) => typeof item === "string" && item.trim(),
      )
    : [];

  if (!vision && missions.length === 0) return null;

  return (
    <section
      id="vision-mission"
      className="scroll-mt-18 border-b border-gray-200 bg-white py-12 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-3xl">
          <span className="text-xs font-semibold tracking-wider text-brand-primary uppercase">
            {visionMission.eyebrow}
          </span>
          <h2 className="mt-1 break-words text-2xl font-bold tracking-tight text-gray-900 md:text-4xl">
            <ScrollWordReveal>{visionMission.title}</ScrollWordReveal>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {vision && (
            <div
              className={`min-w-0 ${missions.length > 0 ? "lg:col-span-5" : "lg:col-span-12"}`}
            >
              <Reveal>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-brand-primary">
                  {visionMission.visionLabel}
                </h3>
                <p className="max-w-3xl break-words text-xl font-medium leading-snug tracking-tight text-gray-900 sm:text-2xl">
                  {vision}
                </p>
              </Reveal>
            </div>
          )}

          {missions.length > 0 && (
            <div
              className={`min-w-0 ${vision ? "lg:col-span-7" : "lg:col-span-12"}`}
            >
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-gray-200 pb-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-primary">
                  {visionMission.missionLabel}
                </h3>
                <span className="text-xs font-medium tabular-nums text-gray-500">
                  {String(missions.length).padStart(2, "0")} butir
                </span>
              </div>
              <ol className="divide-y divide-gray-200">
                {missions.map((mission, index) => (
                  <li key={index}>
                    <Reveal
                      delay={index * 0.05}
                      className="flex min-w-0 gap-4 py-3"
                    >
                      <span className="mt-0.5 shrink-0 text-xs font-semibold tabular-nums text-brand-primary">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <p className="min-w-0 break-words text-sm leading-relaxed text-gray-700 sm:text-base">
                        {mission}
                      </p>
                    </Reveal>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default VisionMission;
