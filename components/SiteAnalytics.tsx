"use client";

import { Analytics } from "@vercel/analytics/next";
import { isFramed } from "@/lib/is-framed";

export function SiteAnalytics() {
  return <Analytics beforeSend={(event) => (isFramed() ? null : event)} />;
}
