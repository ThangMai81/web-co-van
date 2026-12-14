import { Star } from "@/lib/icons";

export default function StarRating({
  value,
  size = 16,
}: {
  value: number;
  size?: number;
}) {
  const rounded = Math.round(value);
  // "4,3 trên 5 sao" thay vì "4.333333 trên 5 sao"; role="img" để trình đọc màn hình đọc nhãn của khối.
  const label = `${value.toLocaleString("vi-VN", { maximumFractionDigits: 1 })} trên 5 sao`;

  return (
    <div
      role="img"
      className="flex items-center gap-0.5"
      aria-label={label}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          aria-hidden="true"
          className={
            n <= rounded
              ? "fill-yellow text-yellow"
              : "fill-transparent text-blue/20"
          }
        />
      ))}
    </div>
  );
}
