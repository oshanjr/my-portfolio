import { Hero } from "../components/Hero";
import { Marquee } from "../components/Marquee";
import { BentoGrid } from "../components/BentoGrid";
import { MusicSection } from "../components/MusicSection";
import { ContactForm } from "../components/ContactForm";

export function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <BentoGrid />
      <MusicSection />
      <ContactForm />
    </>
  );
}
