import type { Program } from "@/types/program";
import { getCachedApiJson } from "@/lib/apiCache";
import { Reveal } from "@/components/animation/Reveal";
import ProgramCard from "./ProgramCard";

async function getUpcoming(): Promise<Program[]> {
  try {
    // Cùng đường dẫn với trang /programs khi không lọc, để dùng chung bộ nhớ đệm.
    const json = (await getCachedApiJson("/api/programs?")) as { data?: Program[] };
    return (Array.isArray(json?.data) ? json.data : [])
      .filter((p) => p.status === "upcoming")
      .slice(0, 2);
  } catch {
    // Khối phụ: không lấy được danh sách thì ẩn, không làm hỏng trang chi tiết.
    return [];
  }
}

/** Cuối trang chương trình đã qua: các chương trình khách còn đăng ký được. Không có thì không hiện gì. */
export default async function UpcomingPrograms() {
  const programs = await getUpcoming();
  if (programs.length === 0) return null;
  return (
    <section aria-labelledby="upcoming-programs-heading" className="bg-white">
      <div className="mx-auto max-w-[var(--page-w)] px-6 py-14 md:py-16">
        <div className="mx-auto max-w-4xl">
          <h2
            id="upcoming-programs-heading"
            className="mb-7 border-l-4 border-yellow pl-4 font-editorial text-3xl font-bold leading-tight text-blue md:text-4xl"
          >
            Chương trình sắp diễn ra
          </h2>
          <ul className="grid gap-5 sm:grid-cols-2">
            {programs.map((program, index) => (
              <li key={program._id}>
                <Reveal direction="up" delay={index * 120} className="h-full">
                  <ProgramCard program={program} />
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
