import { getCachedApiJson } from "@/lib/apiCache";
import { programIcs, type CalendarProgram } from "@/lib/programCalendar";

// Tệp lịch (.ics) của một chương trình có ngày cụ thể: iPhone, Outlook mở là thêm được vào lịch.
export const dynamic = "force-dynamic";

const plain = (message: string, status: number) =>
  new Response(message, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let programs: CalendarProgram[];
  try {
    // Cùng danh sách (và bộ nhớ đệm) với trang /programs, nên slug lạ không tạo thêm lượt gọi back-end.
    const json = (await getCachedApiJson("/api/programs?")) as { data?: unknown };
    programs = Array.isArray(json.data) ? (json.data as CalendarProgram[]) : [];
  } catch {
    return plain("Máy chủ đang bận, bạn thử lại sau ít phút nhé.", 503);
  }
  const program = programs.find((item) => item.slug === slug);
  const ics = program && programIcs(program);
  if (!ics) return plain("Không có lịch cho chương trình này.", 404);
  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `inline; filename="${program.slug.replace(/[^\w-]/g, "")}.ics"`,
      "Cache-Control": "public, max-age=300",
      "X-Robots-Tag": "noindex",
    },
  });
}
