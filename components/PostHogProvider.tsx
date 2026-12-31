'use client';

import { useEffect, type ReactNode } from 'react';
import posthog from 'posthog-js';

type Props = { children: ReactNode };

export function PostHogProvider({ children }: Props) {
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_POSTHOG_API_KEY) return;
    if (posthog.__loaded) return;

    posthog.init(process.env.NEXT_PUBLIC_POSTHOG_API_KEY, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com',
      capture_pageview: true,
      autocapture: false,
      before_send: (event) => {
        if (event) event.properties = { ...event.properties, $geoip_disable: true };
        return event;
      },
      disable_session_recording: true,
      enable_heatmaps: false,
      capture_pageleave: false,
      capture_exceptions: false,
      capture_dead_clicks: false,
      capture_performance: false,
      disable_surveys: true,
      // Skips the account's remote settings, which can turn on console log capture and chat.
      advanced_disable_flags: true,
      loaded: () => posthog.register({ site: 'bill-of-computational-rights' }),
    });
  }, []);

  return <>{children}</>;
}
