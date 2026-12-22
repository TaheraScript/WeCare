import { FeatureSection } from "@/components/home/feature-section";
import { Hero } from "@/components/home/hero";
import { CtaSection, HowItWorksSection } from "@/components/home/sections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeatureSection />
      <HowItWorksSection />
      <CtaSection />
    </>
  );
}
