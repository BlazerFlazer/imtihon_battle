'use client';

import { useEffect } from 'react';
import { setSoundPreference } from '@/lib/client/sound';

/** The account's sound setting wins on every device the user signs in on. */
export function SoundSync({ enabled }: { enabled: boolean }) {
  useEffect(() => setSoundPreference(enabled), [enabled]);
  return null;
}
