import { CoachDirectory } from "@/components/coaching/CoachDirectory";
import { Reveal } from "@/components/animation/Reveal";
import { HomeHeroBackdrop } from "@/components/home-page/HomeHeroBackdrop";
import { getCoaches } from "@/data/coaches";

export async function About() {
  const coaches = await getCoaches();
  const hasChoice = coaches.length > 1;

  return (
    <section id="companions" className="relative isolate scroll-mt-24 overflow-hidden bg-blue px-6 py-24 text-white">
      <HomeHeroBackdrop
        variant="coaching"
        // Nền phủ tối nên dùng bản 540p nhẹ (bản 720p tốn thêm khoảng 1,8 MB mỗi lượt xem; Render chỉ cho 5 GB một tháng).
        videoSource="/videos/home-fansipan-loop-540.mp4"
        portraitVideoSource="/videos/home-fansipan-loop-540-portrait.mp4"
        posterSource="/images/home-fansipan-poster.webp"
      />
      <div className="relative z-10 mx-auto max-w-[var(--page-w)]">
        <Reveal preset="soft" className="mb-12 max-w-3xl">
          <>
            <div className="mb-4 font-mono text-sm uppercase tracking-widest text-yellow">Đội ngũ đồng hành</div>
            <h2 className="font-display text-4xl font-bold text-white md:text-6xl">{hasChoice ? "Chọn" : "Gặp"} người đồng hành <span className="text-yellow">của bạn</span></h2>
            <p className="mt-5 max-w-2xl leading-7 text-white/75">
              {hasChoice
                ? "Mỗi người có một thế mạnh và cách lắng nghe riêng. Chọn lĩnh vực bạn quan tâm, xem hồ sơ từng người và gửi yêu cầu cho đúng coach bạn muốn gặp."
                : "Xem hồ sơ, cách làm việc và khung giờ nhận phiên, rồi gửi yêu cầu khi bạn thấy phù hợp."}
            </p>
          </>
        </Reveal>
        <CoachDirectory coaches={coaches} />
        {/* Chỉ ghi chú khi thật sự có hồ sơ demo — tránh làm khách nghi ngờ khi đội ngũ toàn người thật. */}
        {coaches.some((coach) => coach.isDemo) && (
          <p className="mt-8 text-xs leading-5 text-white/55">Các hồ sơ gắn nhãn “Hồ sơ demo” là danh tính minh họa, chưa đại diện cho nhân sự thật của Sunshine Center.</p>
        )}
      </div>
    </section>
  );
}
