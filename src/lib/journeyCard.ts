import { formatNumber, JOURNEY_YEAR, totalSummit, type YearTrip } from "./yearJourney";

const WIDTH = 1080;
const HEIGHT = 1350;
const NAVY = "#142850";
const YELLOW = "#fece01";
const FONT = "'Segoe UI', system-ui, -apple-system, Roboto, sans-serif";

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Không tải được ảnh"));
    image.src = src;
  });
}

/** Cắt dòng theo bề rộng thật của chữ. */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  return line ? [...lines, line] : lines;
}

/** Vẽ thẻ 4:5 (1080×1350, vừa khung Facebook) ngay trên máy khách, không gửi gì đi đâu. */
export async function drawJourneyCard({ heading, subtitle, trips }: { heading: string; subtitle: string; trips: YearTrip[] }) {
  const cover = trips.at(-1) ?? null;
  // Ảnh đã nén sẵn của trang; cùng tên miền nên canvas xuất ảnh được.
  const [photo, logo] = await Promise.all([
    cover ? loadImage(`/_next/image?url=${encodeURIComponent(cover.image)}&w=1200&q=75`) : null,
    loadImage(`/_next/image?url=${encodeURIComponent("/images/Sunshine_brand_without_slogan.png")}&w=128&q=75`).catch(() => null),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Trình duyệt không vẽ được ảnh");
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const photoHeight = 640;
  if (photo) {
    const scale = Math.max(WIDTH / photo.width, photoHeight / photo.height);
    const w = photo.width * scale;
    const h = photo.height * scale;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, WIDTH, photoHeight);
    ctx.clip();
    ctx.drawImage(photo, (WIDTH - w) / 2, (photoHeight - h) / 2, w, h);
    ctx.restore();
    const fade = ctx.createLinearGradient(0, photoHeight - 260, 0, photoHeight);
    fade.addColorStop(0, "rgba(20,40,80,0)");
    fade.addColorStop(1, NAVY);
    ctx.fillStyle = fade;
    ctx.fillRect(0, photoHeight - 260, WIDTH, 261);
  }

  const left = 80;
  const maxWidth = WIDTH - left * 2;
  let y = photoHeight + 40;
  ctx.fillStyle = "#fff";
  let size = 68;
  let lines: string[] = [];
  // Tên dài thì thu chữ cho vừa hai dòng.
  do {
    ctx.font = `800 ${size}px ${FONT}`;
    lines = wrap(ctx, heading, maxWidth);
    size -= 4;
  } while (lines.length > 2 && size > 36);
  for (const line of lines.slice(0, 2)) {
    ctx.fillText(line, left, y);
    y += size + 16;
  }
  ctx.fillStyle = "rgba(255,255,255,.78)";
  ctx.font = `400 32px ${FONT}`;
  ctx.fillText(subtitle, left, y);
  y += 72;

  for (const trip of trips) {
    ctx.fillStyle = YELLOW;
    ctx.beginPath();
    ctx.arc(left + 9, y - 11, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = `700 34px ${FONT}`;
    ctx.fillText(trip.shortTitle, left + 40, y);
    ctx.fillStyle = "rgba(255,255,255,.78)";
    ctx.font = `400 30px ${FONT}`;
    ctx.textAlign = "right";
    ctx.fillText(trip.summit ? `${formatNumber(trip.summit)} m` : trip.when, WIDTH - left, y);
    ctx.textAlign = "left";
    y += 58;
  }

  const meters = totalSummit(trips);
  if (meters > 0) {
    ctx.fillStyle = YELLOW;
    ctx.font = `800 76px ${FONT}`;
    ctx.fillText(`${formatNumber(meters)} m`, left, HEIGHT - 132);
    ctx.fillStyle = "rgba(255,255,255,.78)";
    ctx.font = `400 28px ${FONT}`;
    ctx.fillText("tổng độ cao các đỉnh đã tới", left, HEIGHT - 84);
  }
  ctx.textAlign = "right";
  ctx.fillStyle = "#fff";
  ctx.font = `700 30px ${FONT}`;
  ctx.fillText("Sunshine Center", WIDTH - left, HEIGHT - 84);
  ctx.textAlign = "left";
  if (logo) {
    const h = 84;
    const w = (logo.width / logo.height) * h;
    ctx.drawImage(logo, WIDTH - left - w, HEIGHT - 84 - 34 - h, w, h);
  }

  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Không tạo được ảnh"))), "image/jpeg", 0.9),
  );
}

export const JOURNEY_CARD_FILE = `hanh-trinh-${JOURNEY_YEAR}-sunshine.jpg`;
