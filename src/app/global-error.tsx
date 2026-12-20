"use client";

import type { ErrorInfo } from "next/error";
import { useReloadOnChunkLoadError } from "@/lib/chunkLoadError";

// Chỉ hiện khi chính layout gốc bị lỗi. Trang này thay cả layout nên không có CSS chung/phông chữ:
// dùng style viết thẳng, giữ màu thương hiệu.
export default function GlobalError({ error, unstable_retry }: ErrorInfo) {
  // Lỗi tải file JS sau khi deploy bản mới: tự tải lại trang một lần (xem lib/chunkLoadError).
  useReloadOnChunkLoadError(error);
  return (
    <html lang="vi">
      <body
        style={{
          margin: 0,
          minHeight: "100svh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "48px 16px",
          background: "#ffffff",
          color: "#142850",
          fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
          textAlign: "center",
        }}
      >
        <title>Có lỗi xảy ra — Sunshine Center</title>
        <main style={{ maxWidth: 480 }}>
          <p style={{ fontSize: 14, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", opacity: 0.7 }}>
            Sunshine Center
          </p>
          <h1 style={{ fontSize: 28, lineHeight: 1.25, margin: "12px 0 0" }}>Trang tạm thời chưa hiển thị được</h1>
          <p style={{ fontSize: 16, lineHeight: 1.75, margin: "16px 0 0", opacity: 0.8 }}>
            Bạn vui lòng thử lại sau giây lát. Nếu cần hỗ trợ ngay, hãy gọi{" "}
            {/* Bấm để gọi trên điện thoại (dạng +84 gọi được cả từ sim nước ngoài). */}
            <a href="tel:+84935626186" style={{ color: "inherit", fontWeight: 700, whiteSpace: "nowrap", textUnderlineOffset: 3 }}>
              0935 626 186
            </a>
            .
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginTop: 28 }}>
            <button
              type="button"
              onClick={() => unstable_retry()}
              style={{ minHeight: 44, padding: "12px 24px", borderRadius: 999, border: 0, background: "#142850", color: "#fff", fontSize: 16, fontWeight: 600, cursor: "pointer" }}
            >
              Thử lại
            </button>
            {/* Thẻ <a> thường (không dùng Link): layout gốc đang lỗi nên tải lại hẳn trang chủ. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              style={{ minHeight: 44, boxSizing: "border-box", display: "inline-flex", alignItems: "center", padding: "12px 24px", borderRadius: 999, border: "1px solid rgba(20,40,80,0.2)", color: "#142850", fontSize: 16, fontWeight: 600, textDecoration: "none" }}
            >
              Về trang chủ
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
