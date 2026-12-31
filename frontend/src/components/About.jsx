import podorukun from "../assets/podo-rukun.png";
import "@fortawesome/fontawesome-free/css/all.min.css";
import { useSiteContent } from "../lib/siteContent";
import { safeHttpsUrl, safeImageUrl } from "../lib/siteContentUtils";
import ScrollWordReveal from "./ScrollWordReveal";
import VisionMission from "./VisionMission";
import useScrollReveal from "../lib/useScrollReveal";

const About = () => {
  const { about, sections, site } = useSiteContent();
  const sectionRef = useScrollReveal();
  const profileUrl = safeHttpsUrl(about.profileUrl);

  return (
    <>
    <section
      ref={sectionRef}
      className="py-12 md:py-20 bg-white border-b border-gray-200 scroll-mt-18"
      id="about"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-reveal className="max-w-3xl mb-12">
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
          <div data-reveal className="lg:col-span-4 flex justify-center">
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
          <div data-reveal className="lg:col-span-8 min-w-0 space-y-4 break-words text-base text-gray-600 leading-relaxed">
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
    <VisionMission />
    </>
  );
};

export default About;
