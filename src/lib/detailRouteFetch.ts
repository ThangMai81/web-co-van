// Server-side helper imported only by the course and program Server Components.
import { cache } from "react";
import { stripPrices } from "./stripPrices";
type FailureKind =
  | "network"
  | "timeout"
  | "http-5xx"
  | "non-json"
  | "invalid-data"
  | "http-client"
  | "invalid-url"
  | "deadline";

type Failure = {
  kind: FailureKind;
  status?: number;
};

type DetailDataGuard<T> = (value: unknown) => value is T;

const DETAIL_REVALIDATE_SECONDS = 300;
const MAX_ATTEMPTS = 4;
const TOTAL_BUDGET_MS = 55_000; // back-end Render Free cần khoảng 1 phút để thức dậy
const PER_ATTEMPT_TIMEOUT_MS = 20_000;
const ATTEMPT_START_OFFSETS_MS = [0, 2_000, 22_000, 40_000] as const;

class DetailRouteFetchError extends Error {
  constructor(readonly failure: Failure) {
    super("Unable to load detail data.");
    this.name = "DetailRouteFetchError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasDataProperty(
  value: unknown,
): value is Record<string, unknown> & { data: unknown } {
  return (
    isRecord(value) &&
    Object.prototype.hasOwnProperty.call(value, "data")
  );
}

function logFailure(
  level: "warn" | "error",
  path: string,
  attempt: number,
  failure: Failure,
) {
  console[level]("[detail-route-fetch]", {
    path,
    attempt,
    kind: failure.kind,
    ...(failure.status === undefined ? {} : { status: failure.status }),
  });
}

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

// Back-end vừa hỏng hẳn (đã hết lượt thử ~40–55 giây): trong ít giây sau, các lượt gọi cùng đường dẫn báo lỗi ngay
// thay vì thử lại từ đầu. Một request gọi lần lượt generateMetadata rồi nội dung trang, nên trước đây khách chờ
// hai vòng (~80 giây) mới thấy trang lỗi; nay một vòng. Chỉ nhớ 5 giây: đủ cho các lượt gọi trong cùng request,
// và đã hết hạn khi trang lỗi tự thử lại (sớm nhất sau 6 giây, xem DetailRouteUnavailable).
const RECENT_FAILURE_MS = 5_000;
const recentFailures = new Map<string, { at: number; error: unknown }>();

function rememberFailure(endpoint: string, error: unknown) {
  const now = Date.now();
  for (const [key, failure] of recentFailures) {
    if (now - failure.at >= RECENT_FAILURE_MS) recentFailures.delete(key);
  }
  recentFailures.set(endpoint, { at: now, error });
}

/**
 * Lấy dữ liệu trang chi tiết. Trang được dựng sẵn và làm mới sau DETAIL_REVALIDATE_SECONDS (generateStaticParams trong
 * page.tsx); làm mới mà back-end lỗi thì hàm này ném lỗi và Next giữ bản trang cũ. `cache` gộp các lượt gọi trong cùng
 * một lần dựng trang (tiêu đề, dữ liệu cấu trúc, nội dung).
 */
const loadDetail = cache((endpoint: string, isExpectedData: DetailDataGuard<unknown>) =>
  fetchDetailRouteDataUncached(endpoint, isExpectedData),
);

export async function fetchDetailRouteData<T>(
  endpoint: string,
  isExpectedData: DetailDataGuard<T>,
): Promise<T | null> {
  const failure = recentFailures.get(endpoint);
  if (failure && Date.now() - failure.at < RECENT_FAILURE_MS) throw failure.error;
  try {
    return (await loadDetail(endpoint, isExpectedData)) as T | null;
  } catch (error) {
    rememberFailure(endpoint, error);
    throw error;
  }
}

async function fetchDetailRouteDataUncached<T>(
  endpoint: string,
  isExpectedData: DetailDataGuard<T>,
): Promise<T | null> {
  let requestUrl: string;
  let path: string;

  try {
    const parsed = new URL(endpoint);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("Unsupported protocol");
    }
    requestUrl = parsed.toString();
    path = parsed.pathname;
  } catch {
    logFailure("error", "[invalid-url]", 0, { kind: "invalid-url" });
    throw new DetailRouteFetchError({ kind: "invalid-url" });
  }

  const startedAt = Date.now();
  const deadlineAt = startedAt + TOTAL_BUDGET_MS;
  let attemptsMade = 0;
  let lastFailure: Failure = { kind: "deadline" };

  for (let index = 0; index < MAX_ATTEMPTS; index += 1) {
    const attempt = index + 1;
    const scheduledStart = startedAt + ATTEMPT_START_OFFSETS_MS[index];
    const delayMs = Math.min(
      Math.max(0, scheduledStart - Date.now()),
      Math.max(0, deadlineAt - Date.now()),
    );

    if (delayMs > 0) await wait(delayMs);
    if (Date.now() >= deadlineAt) {
      lastFailure = { kind: "deadline" };
      break;
    }

    const remainingMs = deadlineAt - Date.now();
    const controller = new AbortController();
    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, Math.min(PER_ATTEMPT_TIMEOUT_MS, remainingMs));
    attemptsMade = attempt;

    let retryableFailure: Failure | null = null;

    try {
      const response = await fetch(requestUrl, {
        method: "GET",
        next: { revalidate: DETAIL_REVALIDATE_SECONDS },
        signal: controller.signal,
      });

      if (timedOut || Date.now() >= deadlineAt) {
        retryableFailure = { kind: "timeout" };
      } else if (response.status === 404) {
        return null;
      } else if (response.status >= 500) {
        retryableFailure = { kind: "http-5xx", status: response.status };
      } else if (!response.ok) {
        throw new DetailRouteFetchError({
          kind: "http-client",
          status: response.status,
        });
      } else {
        let payload: unknown = undefined;
        try {
          payload = stripPrices(await response.json());
        } catch {
          retryableFailure = {
            kind: timedOut ? "timeout" : "non-json",
            status: response.status,
          };
        }

        if (!retryableFailure) {
          if (timedOut || Date.now() >= deadlineAt) {
            retryableFailure = { kind: "timeout", status: response.status };
          } else if (
            !hasDataProperty(payload) ||
            !isExpectedData(payload.data)
          ) {
            throw new DetailRouteFetchError({
              kind: "invalid-data",
              status: response.status,
            });
          } else {
            return payload.data;
          }
        }
      }
    } catch (error) {
      if (error instanceof DetailRouteFetchError) {
        logFailure("error", path, attempt, error.failure);
        throw error;
      }

      retryableFailure = {
        kind: timedOut ? "timeout" : "network",
      };
    } finally {
      clearTimeout(timeoutId);
      controller.abort();
    }

    if (retryableFailure) {
      lastFailure = retryableFailure;
      logFailure("warn", path, attempt, retryableFailure);
    }
  }

  console.error("[detail-route-fetch] exhausted", {
    path,
    attempts: attemptsMade,
    elapsedMs: Date.now() - startedAt,
    kind: lastFailure.kind,
    ...(lastFailure.status === undefined
      ? {}
      : { status: lastFailure.status }),
    deadlineExceeded: Date.now() >= deadlineAt,
  });
  throw new DetailRouteFetchError(lastFailure);
}
