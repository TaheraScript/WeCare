import { DepartmentsSection } from "@/components/home/departments-section";
import { FeaturedSpecialists } from "@/components/home/featured-specialists";
import { Hero } from "@/components/home/hero";
import { HowItWorksSection } from "@/components/home/how-it-works";
import { TestimonialsSlider } from "@/components/home/testimonials-slider";
import { TrustMetrics } from "@/components/home/trust-metrics";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedSpecialists />
      <DepartmentsSection />
      <HowItWorksSection />
      <TrustMetrics />
      <TestimonialsSlider />
    </>
  );
}
