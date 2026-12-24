import { bootSeconds } from "@/lib/bootTime";

export const dynamic = "force-dynamic";

/** Máy chủ web đã chạy bao lâu và khởi động mất bao lâu (giây): để biết một lần đo có rơi vào lúc máy vừa ngủ dậy không. */
export function GET() {
  return Response.json(
    { ok: true, uptime: Math.round(process.uptime()), boot: bootSeconds() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
