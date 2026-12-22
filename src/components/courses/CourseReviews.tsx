"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useStoredUser } from "@/lib/useStoredUser";
import type { RatingBreakdownItem, Review } from "@/types/course";
import StarRating from "../ui/StarRating";
import { friendlyError } from "@/lib/friendlyError";
import { signInHref } from "@/lib/signInHref";
import { SlowServerHint } from "@/components/ui/SlowServerHint";
import { warmUpApi } from "@/lib/warmUpApi";
import { nameInitial } from "@/lib/nameInitial";
import { viValidationProps } from "@/lib/viValidation";

export default function CourseReviews({
  courseId,
  ratingAverage,
  ratingCount,
  breakdown,
  reviews,
  storyLink,
}: {
  courseId: string;
  ratingAverage: number;
  ratingCount: number;
  breakdown: RatingBreakdownItem[];
  reviews: Review[];
  /** Lời kể của học viên, hiện khi khóa chưa có đánh giá. */
  storyLink: { href: string; label: string };
}) {
  const [localReviews, setLocalReviews] = useState(reviews);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  // Gửi xong, form biến mất → đưa focus tới lời cảm ơn thay vì rơi về <body>.
  const [justReviewed, setJustReviewed] = useState(false);
  const thanksRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (justReviewed) thanksRef.current?.focus();
  }, [justReviewed]);

  const user = useStoredUser();
  // Mỗi người chỉ đánh giá 1 lần (back-end có unique index) → không mời viết lại, tránh lỗi 409.
  const hasReviewed = Boolean(user && localReviews.some((review) => review.user?._id === user.id));
  const pathname = usePathname();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);
    try {
      const res = await apiFetch(`/api/courses/${courseId}/reviews`, {
        method: "POST",
        body: JSON.stringify({ rating, comment }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Có lỗi xảy ra, vui lòng thử lại.");
      setLocalReviews((prev) => [json.data, ...prev]);
      setComment("");
      setJustReviewed(true);
    } catch (err) {
      setError(friendlyError(err, "Có lỗi xảy ra, vui lòng thử lại."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <h2 className="mb-5 font-editorial text-3xl font-bold text-blue">Đánh giá</h2>

      {/* Tổng quan rating */}
      {ratingCount > 0 ? (
        <div className="rounded-xl border border-blue/10 bg-blue/5 p-5">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="font-display text-4xl font-extrabold text-blue">
                {ratingAverage.toFixed(1)}
              </span>
              <div>
                <StarRating value={ratingAverage} size={16} />
                <div className="mt-0.5 text-xs font-medium text-blue/70">
                  {ratingCount} lượt đánh giá
                </div>
              </div>
            </div>

            {breakdown.some((b) => b.count > 0) && (
              <div className="flex flex-wrap gap-2">
                {breakdown
                  .filter((b) => b.count > 0)
                  .sort((a, b) => b.star - a.star)
                  .map((b) => (
                    <span
                      key={b.star}
                      className="inline-flex items-center gap-1 rounded-full border border-blue/15 bg-white px-3 py-1 text-xs font-bold text-blue"
                    >
                      {b.star} sao
                      <span className="font-normal text-blue/70">({b.count})</span>
                    </span>
                  ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-4 rounded-xl border border-dashed border-blue/20 bg-blue/[0.03] p-5">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-yellow/20 text-2xl text-yellow" aria-hidden="true">
            ★
          </span>
          <div>
            <p className="font-bold text-blue">Chưa có đánh giá cho khóa học này</p>
            <p className="mt-0.5 text-sm text-blue/70">
              Nếu bạn đã tham gia, hãy chia sẻ cảm nhận để giúp người đến sau.
            </p>
            {/* Chưa có đánh giá nhưng đã có lời kể thật của học viên: dẫn khách tới đó. */}
            <Link
              href={storyLink.href}
              className="mt-1 inline-flex min-h-11 items-center text-sm font-bold text-blue underline decoration-yellow decoration-2 underline-offset-4 hover:decoration-blue"
            >
              {storyLink.label}&nbsp;→
            </Link>
          </div>
        </div>
      )}

      {/* Form gửi đánh giá */}
      {hasReviewed ? (
        <p ref={thanksRef} tabIndex={-1} className="mt-4 rounded-xl border border-blue/10 bg-blue/5 px-5 py-4 text-sm font-medium text-blue/70">
          Cảm ơn bạn đã chia sẻ đánh giá cho khóa học này.
        </p>
      ) : user ? (
        <form
          {...viValidationProps}
          onSubmit={handleSubmit}
          onFocus={warmUpApi}
          className="mt-5 rounded-xl border border-blue/15 bg-white p-5"
        >
          <h3 className="mb-3 font-editorial text-xl font-bold text-blue">Viết đánh giá của bạn</h3>
          <div className="mb-3">
            <label
              htmlFor={`course-review-rating-${courseId}`}
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-blue/70"
            >
              Số sao
            </label>
            <select
              id={`course-review-rating-${courseId}`}
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="rounded-xl border-2 border-blue/15 bg-blue/5 px-4 py-2 text-sm font-bold text-blue outline-none focus-visible:outline-hidden focus:border-blue"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                // aria-label: trình đọc màn hình đọc "5 sao, Xuất sắc" thay vì "ngôi sao đen" 5 lần.
                <option key={n} value={n} aria-label={`${n} sao, ${["Xuất sắc", "Tốt", "Khá", "Trung bình", "Kém"][5 - n]}`}>
                  {"★".repeat(n)} — {["Xuất sắc", "Tốt", "Khá", "Trung bình", "Kém"][5 - n]}
                </option>
              ))}
            </select>
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={2000}
            aria-label="Nội dung đánh giá"
            placeholder="Chia sẻ cảm nhận của bạn về khóa học này…"
            rows={3}
            className="w-full rounded-xl border-2 border-blue/15 bg-blue/5 p-3 text-sm font-medium text-blue outline-none focus-visible:outline-hidden focus:border-blue"
          />
          {error && (
            <p role="alert" className="mt-2 text-sm font-bold text-red-700">{error}</p>
          )}
          <button
            type="submit"
            // aria-disabled (không dùng disabled): nút giữ được focus bàn phím trong lúc gửi.
            aria-disabled={submitting || undefined}
            className="mt-3 rounded-full bg-yellow px-6 py-2.5 text-sm font-bold text-blue transition hover:brightness-95 aria-disabled:cursor-wait aria-disabled:opacity-50"
          >
            {submitting ? "Đang gửi…" : "Gửi đánh giá"}
          </button>
          {submitting && <SlowServerHint className="mt-2" />}
        </form>
      ) : (
        <p className="mt-4 rounded-xl border border-blue/10 bg-blue/5 px-5 py-4 text-sm font-medium text-blue/70">
          Bạn cần{" "}
          {/* Đăng nhập xong quay về đúng mục đánh giá (id ở CourseDetailPage) để viết luôn, không phải cuộn tìm lại. */}
          <Link href={signInHref(`${pathname}#course-reviews`)} className="font-bold text-blue underline underline-offset-2 hover:text-[#8a6300]">
            đăng nhập
          </Link>{" "}
          để gửi đánh giá cho khóa học này.
        </p>
      )}

      {/* Danh sách review */}
      <div className="mt-5 space-y-3">
        {localReviews.length === 0 ? (
          null
        ) : (
          localReviews.map((review, i) => (
            <div
              key={review._id}
              className="rounded-xl border border-blue/10 bg-white p-4 sm:p-5"
              style={{
                animation: `review-enter 350ms cubic-bezier(0.22,1,0.36,1) ${i * 40}ms both`,
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-yellow font-mono text-sm font-bold text-blue">
                    {nameInitial(review.user.name)}
                  </div>
                  <div>
                    <span className="font-bold text-blue">{review.user.name}</span>
                    <div className="mt-0.5">
                      <StarRating value={review.rating} size={12} />
                    </div>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-medium text-blue/70">
                  {new Date(review.createdAt).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}
                </span>
              </div>
              {review.comment && (
                <p className="mt-3 text-sm font-medium leading-relaxed text-blue/80">
                  {review.comment}
                </p>
              )}
            </div>
          ))
        )}
      </div>

      <style>{`
        @keyframes review-enter {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          [style*="review-enter"] { animation: none !important; }
        }
      `}</style>
    </section>
  );
}
