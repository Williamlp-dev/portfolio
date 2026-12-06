import { PageFlightCanvas } from "@/components/portfolio/flight/page-flight-canvas";
import { ContactSection } from "@/components/portfolio/sections/contact-section";
import { HeroSection } from "@/components/portfolio/sections/hero-section";
import { ProjectsSection } from "@/components/portfolio/sections/projects-section";
import { StackSection } from "@/components/portfolio/sections/stack-section";
import { TimelineSection } from "@/components/portfolio/sections/timeline-section";
import { SiteFooter } from "@/components/portfolio/site-footer";
import { SiteHeader } from "@/components/portfolio/site-header";

export default function Page() {
  return (
    <PageFlightCanvas>
      <SiteHeader />
      <main className="relative z-10 mx-auto max-w-5xl space-y-20 sm:space-y-28 lg:space-y-32 px-5 sm:px-8">
        <HeroSection />
        <ProjectsSection />
        <TimelineSection />
        <StackSection />
        <div className="space-y-14">
          <ContactSection />
          <SiteFooter />
        </div>
      </main>
    </PageFlightCanvas>
  );
}
