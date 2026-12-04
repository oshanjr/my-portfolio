import { Hero } from "../components/Hero";
import { Marquee } from "../components/Marquee";
import { BentoGrid } from "../components/BentoGrid";
import { PricingSection } from "../components/PricingSection";
import { ContactForm } from "../components/ContactForm";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Marquee />
      <BentoGrid />
      <PricingSection />
      <ContactForm />
    </>
  );
}
