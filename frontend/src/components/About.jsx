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
      initial={reduceMotion ? false : { opacity: 0, y: 28 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, ease: [0.32, 0.72, 0, 1], delay }}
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
        className="scroll-mt-18 border-b border-black/5 bg-[#f6f7f5] py-24 md:py-32"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Kolom kiri: arahan lembaga dan pernyataan visi */}
            <div className="min-w-0 lg:col-span-5">
              <span className="inline-flex items-center rounded-full bg-white/80 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-brand-dark ring-1 ring-black/5">
                {visionMission.eyebrow}
              </span>
              <h2 className="mt-6 text-[clamp(1.75rem,3vw,2.6rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-gray-900">
                <ScrollWordReveal>{visionMission.title}</ScrollWordReveal>
              </h2>

              {vision && (
                <Reveal className="mt-10 md:mt-12">
                  {/* Double-bezel: pelat luar tipis, pelat dalam yang menyala */}
                  <div className="rounded-[2rem] bg-black/[0.035] p-1.5 ring-1 ring-black/5">
                    <div className="rounded-[calc(2rem-0.375rem)] bg-white p-7 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_24px_60px_-32px_rgba(15,23,42,0.35)] sm:p-9">
                      <div className="flex items-center gap-3">
                        <span
                          className="h-px w-7 bg-brand-primary/50"
                          aria-hidden="true"
                        ></span>
                        <h3 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-brand-primary">
                          {visionMission.visionLabel}
                        </h3>
                      </div>
                      <p className="mt-6 break-words text-[clamp(1.125rem,1.5vw,1.375rem)] font-medium leading-[1.55] tracking-[-0.01em] text-gray-900">
                        {vision}
                      </p>
                    </div>
                  </div>
                </Reveal>
              )}
            </div>

            {/* Kolom kanan: misi sebagai daftar bernomor, bukan kartu kembar */}
            {missions.length > 0 && (
              <div className="min-w-0 lg:col-span-7">
                <Reveal delay={0.08}>
                  <div className="rounded-[2rem] bg-black/[0.035] p-1.5 ring-1 ring-black/5">
                    <div className="overflow-hidden rounded-[calc(2rem-0.375rem)] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_24px_60px_-32px_rgba(15,23,42,0.35)]">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-black/5 px-6 py-6 sm:px-9 sm:py-7">
                        <h3 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-brand-primary">
                          {visionMission.missionLabel}
                        </h3>
                        <span className="text-[11px] font-medium uppercase tracking-[0.18em] tabular-nums text-gray-400">
                          {String(missions.length).padStart(2, "0")} butir
                        </span>
                      </div>
                      <ol className="divide-y divide-black/5">
                        {missions.map((mission, index) => (
                          <li key={index}>
                            <div className="group flex min-w-0 gap-5 px-6 py-6 transition-colors duration-[600ms] ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-brand-light/60 sm:gap-7 sm:px-9 sm:py-7">
                              <span className="mt-0.5 shrink-0 text-[11px] font-semibold leading-6 tracking-[0.18em] tabular-nums text-gray-400 transition-colors duration-[600ms] ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:text-brand-primary">
                                {String(index + 1).padStart(2, "0")}
                              </span>
                              <p className="min-w-0 break-words text-sm leading-[1.75] text-gray-700 sm:text-base">
                                {mission}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </Reveal>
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
