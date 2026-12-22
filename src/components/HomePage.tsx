import { SiteHeader } from "@/components/navigation/SiteHeader";
import { Hero } from "@/components/home-page/Hero";
import { CourseProgramChoice } from "@/components/home-page/CourseProgramChoice";
import { VideoGallery } from "@/components/home-page/VideoGallery";
import { HomeAlbums } from "@/components/home-page/HomeAlbums";
import { AboutSection } from "@/components/home-page/AboutSection";
import { VoicesSection } from "@/components/home-page/VoiceSection";
import { NextTripSection } from "@/components/home-page/NextTripSection";
import { SiteFooter } from "@/components/home-page/SiteFooter";
import { TestimonialsCollage } from "./home-page/TestimonialsCollage";
import { WhySection } from "./home-page/WhySection";
import { InquiryForm } from "./home-page/InquiryForm";

export function HomePage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>
        <Hero />
        <CourseProgramChoice />
        <WhySection />
        <TestimonialsCollage />
        <VideoGallery />
        <HomeAlbums />
        <AboutSection />
        <VoicesSection />
        <InquiryForm />
        <NextTripSection />
      </main>
      <SiteFooter />
    </div>
  );
}
