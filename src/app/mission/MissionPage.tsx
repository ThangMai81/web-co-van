import { SiteHeader } from "@/components/navigation/SiteHeader";
import { SiteFooter } from "@/components/home-page/SiteFooter";
import { Hero } from "@/components/mission/Hero";
import { WhatIsSunshine } from "@/components/mission/WhatIsSunshine";
import { JourneyInside } from "@/components/mission/JourneyInside";
import { Mission } from "@/components/mission/Mission";
import { CultureAndValues } from "@/components/mission/CultureAndValues";
import { Founder } from "@/components/mission/Founder";
import { MissionClosing } from "@/components/mission/MissionClosing";
import { MissionChapterNav } from "@/components/mission/MissionChapterNav";

export function MissionPage() {
  return (
    <div className="min-h-screen overflow-x-clip">
      <SiteHeader />
      <main>
        <Hero />
        <div>
          <MissionChapterNav />
          <WhatIsSunshine />
          <JourneyInside />
          <Mission />
          <CultureAndValues />
          <Founder />
        </div>
        <MissionClosing />
      </main>
      <SiteFooter />
    </div>
  );
}
