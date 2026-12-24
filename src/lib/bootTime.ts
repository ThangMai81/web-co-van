// instrumentation.ts và route handler nằm ở hai gói code khác nhau nên phải chia sẻ qua globalThis.
const shared = globalThis as typeof globalThis & { __bootSeconds?: number };

export function markBooted() {
  shared.__bootSeconds ??= Math.round(process.uptime() * 10) / 10;
}

export const bootSeconds = () => shared.__bootSeconds ?? null;
