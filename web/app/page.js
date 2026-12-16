import Hero from "@/components/home/Hero";
import Statistics from "@/components/home/Statistics";
import HowItWorks from "@/components/home/HowItWorks";
import FeaturedSection from "@/components/home/FeaturedSection";
import ContactSection from "@/components/home/ContactSection";

export default function Home() {
  return (
    <>
      <Hero />
      <Statistics />
      <HowItWorks/>
      <FeaturedSection/>
      <ContactSection/>
    </>
  );
}