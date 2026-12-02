"use client";

import { useEffect } from "react";

type SponsorImpressionProps = {
  sponsorId: string;
  placement: "homepage" | "property";
  pageContext: "homepage" | "property";
};

export default function SponsorImpression({
  sponsorId,
  placement,
  pageContext,
}: SponsorImpressionProps) {
  useEffect(() => {
    const controller = new AbortController();

    fetch(`/api/sponsors/${sponsorId}/impression`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        placement,
        page_context: pageContext,
      }),
      signal: controller.signal,
      keepalive: true,
    }).catch(() => {
      // Impression tracking should not interrupt the page.
    });

    return () => controller.abort();
  }, [sponsorId, placement, pageContext]);

  return null;
}