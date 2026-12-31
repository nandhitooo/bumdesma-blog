import "@fortawesome/fontawesome-free/css/all.min.css";
import { Link } from "react-router-dom";
import { useSiteContent } from "../lib/siteContent";
import { isValidIcon } from "../lib/siteContentUtils";
import MotionCard from "./MotionCard";
import ScrollWordReveal from "./ScrollWordReveal";
import useScrollReveal from "../lib/useScrollReveal";

const Service = () => {
  const { services, sections } = useSiteContent();
  const items = Array.isArray(services?.items) ? services.items : [];
  const sectionRef = useScrollReveal();

  return (
    <section
      ref={sectionRef}
      className="py-12 md:py-20 bg-white border-b border-gray-200 scroll-mt-18"
      id="services"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-reveal className="max-w-3xl mb-12">
          <span className="text-xs font-semibold tracking-wider text-brand-primary uppercase">
            {sections.services.eyebrow}
          </span>
          <h2 className="text-2xl md:text-4xl font-bold text-gray-900 tracking-tight mt-1 mb-3 break-words">
            <ScrollWordReveal>{sections.services.title}</ScrollWordReveal>
          </h2>
          <p className="text-base text-gray-600">
            {sections.services.description}
          </p>
        </div>

        {/* 3 Columns Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((service, index) => {
            const hasValidIcon = isValidIcon(service.icon);
            return (
              <MotionCard
                as="div"
                key={index}
                delay={index * 0.05}
                className="min-w-0 bg-gray-50 p-6 sm:p-7 rounded-lg border border-gray-200 shadow-sm hover:border-gray-300 transition-colors motion-reduce:transition-none flex flex-col justify-between"
              >
                <div>
                  <div className="w-11 h-11 bg-brand-light rounded-lg flex items-center justify-center text-brand-primary mb-5">
                    {hasValidIcon ? (
                      <i className={`fa-solid fa-${service.icon} text-lg`} aria-hidden="true"></i>
                    ) : (
                      <i className="fa-solid fa-gear text-lg" aria-hidden="true"></i>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2 break-words">
                    {service.title}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed break-words">
                    {service.desc}
                  </p>
              </div>
              </MotionCard>
            );
          })}
        </div>

        <div data-reveal className="mt-10">
          <Link
            to="/layanan"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-brand-primary transition-colors motion-reduce:transition-none hover:text-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2"
          >
            <span>{sections.services.cta}</span>
            <i className="fa-solid fa-arrow-right text-xs" aria-hidden="true"></i>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Service;
