import { motion, useReducedMotion } from "motion/react";
import podorukun from "../assets/podo-rukun.png";
import "@fortawesome/fontawesome-free/css/all.min.css";
import { useSiteContent } from "../lib/siteContent";
import { safeHttpsUrl, safeImageUrl } from "../lib/siteContentUtils";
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

const About = () => {
  const { about, visionMission, sections, site } = useSiteContent();
  const profileUrl = safeHttpsUrl(about.profileUrl);
  const vision =
    typeof visionMission.vision === "string" ? visionMission.vision.trim() : "";
  const missions = Array.isArray(visionMission.missions)
    ? visionMission.missions.filter(
        (item) => typeof item === "string" && item.trim(),
      )
    : [];

  return (
    <>
    <section className="py-12 md:py-20 bg-white border-b border-gray-200 scroll-mt-18" id="about">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <span className="text-xs font-semibold tracking-wider text-brand-primary uppercase">
            {sections.about.eyebrow}
          </span>
          <h2 className="text-2xl md:text-4xl font-bold text-gray-900 tracking-tight mt-1 mb-3 break-words">
            <ScrollWordReveal>{about.heading}</ScrollWordReveal>
          </h2>
          <p className="text-base text-gray-600">
            {about.location}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Logo Column */}
          <div className="lg:col-span-4 flex justify-center">
            <div className="w-full max-w-sm p-8 bg-white border border-gray-200 rounded-lg shadow-sm flex items-center justify-center">
              <img
                src={safeImageUrl(site.logoUrl, podorukun)}
                alt={`Logo ${site.name}`}
                className="aspect-square w-48 object-contain sm:w-56"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>

          {/* Copy Column */}
          <div className="lg:col-span-8 min-w-0 space-y-4 break-words text-base text-gray-600 leading-relaxed">
            {Array.isArray(about.paragraphs) &&
              about.paragraphs.map((para, index) => (
                <p
                  key={index}
                  className={
                    index === about.paragraphs.length - 1
                      ? "text-sm text-gray-500 pt-2"
                      : ""
                  }
                >
                  {para}
                </p>
              ))}

            {profileUrl && (
              <div className="pt-4">
                <a
                  href={profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2.5 bg-brand-primary hover:bg-brand-dark text-white text-sm font-medium px-5 py-2.5 rounded-lg shadow-sm transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2"
                >
                  <span>{sections.about.profileCta}</span>
                  <i className="fa-solid fa-file-pdf text-xs" aria-hidden="true"></i>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
    {(vision || missions.length > 0) && (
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
    )}
    </>
  );
};

export default About;
