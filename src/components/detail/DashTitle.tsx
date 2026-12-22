import { Fragment } from "react";

/**
 * Tiêu đề có dấu gạch ("Off Chữa Lành - Tháng 6"): khi phải xuống dòng thì xuống ngay sau dấu gạch,
 * không cắt giữa cụm và không để dấu gạch đứng đầu dòng.
 */
export function DashTitle({ children }: { children: string }) {
  const parts = children.split(/ (?=[-–—] )/).map((part, i) => (i === 0 ? { dash: "", text: part } : { dash: part[0], text: part.slice(2) }));
  return parts.map(({ text }, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="inline-block">
        {text}
        {parts[i + 1] && `\u00a0${parts[i + 1].dash}`}
      </span>
    </Fragment>
  ));
}
