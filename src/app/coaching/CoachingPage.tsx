import { SiteHeader } from "@/components/navigation/SiteHeader";
import { SiteFooter } from "@/components/home-page/SiteFooter";
import { Hero } from "@/components/coaching/Hero";
import { Audience } from "@/components/coaching/Audience";
import { VideoDemo } from "@/components/coaching/VideoDemo";
import { Process } from "@/components/coaching/Process";
import { ProcessVideo } from "@/components/coaching/ProcessVideo";
import { About } from "@/components/coaching/About";
import { CTA } from "@/components/coaching/CTA";
import { FAQ } from "@/components/coaching/FAQ";
import { getCoaches } from "@/data/coaches";

export async function CoachingPage() {
  const coaches = await getCoaches();
  // Một coach: nút đặt lịch tới thẳng form ở hồ sơ coach (trước đây khách phải đi vòng đầu trang → cuối trang → hồ sơ).
  // Nhiều coach: về danh sách để chọn người trước.
  const onlyCoach = coaches.length === 1 ? coaches[0] : null;
  const bookingHref = onlyCoach ? `/coaching/${onlyCoach.slug}#booking` : "#companions";

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>
        <Hero bookingHref={bookingHref} />
        <Audience />
        <VideoDemo />
        <Process />
        <ProcessVideo />
        <About />
        <FAQ />
        <CTA bookingHref={bookingHref} hasChoice={!onlyCoach} />
      </main>
      <SiteFooter />
    </div>
  );
}
