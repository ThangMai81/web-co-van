"use client";

import type { ErrorInfo } from "next/error";
import { useReloadOnChunkLoadError } from "@/lib/chunkLoadError";
import DetailRouteUnavailable from "@/components/ui/DetailRouteUnavailable";

export default function ProgramDetailError({
  error,
  unstable_retry,
}: ErrorInfo) {
  useReloadOnChunkLoadError(error);
  return <DetailRouteUnavailable onRetry={unstable_retry} />;
}
