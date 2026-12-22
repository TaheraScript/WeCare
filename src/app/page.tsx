import { FeatureSection } from "@/components/home/feature-section";
import { Hero } from "@/components/home/hero";
import {
  CtaSection,
  HowItWorksSection,
  RoleBand,
} from "@/components/home/sections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <RoleBand />
      <FeatureSection />
      <HowItWorksSection />
      <CtaSection />
    </>
  );
}
