"use client";

import type { ErrorInfo } from "next/error";
import { useReloadOnChunkLoadError } from "@/lib/chunkLoadError";
import DetailRouteUnavailable from "@/components/ui/DetailRouteUnavailable";

export default function CourseDetailError({
  error,
  retry,
}: ErrorInfo) {
  useReloadOnChunkLoadError(error);
  return <DetailRouteUnavailable onRetry={retry} />;
}
