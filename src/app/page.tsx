import css from "./page.module.css";
import { HeaderLanding } from "@/components/landing/HeaderLanding";
import { StartLanding } from "@/components/landing/StartLanding";
import { ProductLanding } from "@/components/landing/ProductLanding";
import { CarouselMain } from "@/components/landing/CarouselMain";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { RoadmapLanding } from '@/components/landing/RoadmapLanding';
import { ContactsLanding } from '@/components/landing/ContactsLanding';
import { FooterLanding } from '@/components/landing/FooterLanding';

export default function LandingContainers() {
  return (
    <div className={css.container}>
      <HeaderLanding />
      
      <div className={css.content}>
        <StartLanding />
        <ProductLanding />
        <CarouselMain />
        <HowItWorks />
        <RoadmapLanding />
        <ContactsLanding />
        <FooterLanding />
      </div>

    </div>
  );
}
