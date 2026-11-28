'use client';

import Box from '@mui/material/Box';
import { useEffect, useState } from 'react';
import { KokyuEmber } from '@/design-system/components';
import { themePalette } from '@/design-system/theme/useThemePalette';
import { hinokami } from '@/design-system/tokens/primitives/colors';
import { scheduleTokens } from '@/design-system/tokens/component/schedule';
import { minutesToTime } from '@/shared/scheduling/utils/timeHelpers';

export interface NowIndicatorProps {
  dayStartMinutes?: number; // default e.g. 360 (06:00)
  hourHeight?: number; // default 64px
}

export function NowIndicator({
  dayStartMinutes = 360,
  hourHeight = scheduleTokens.timeline.hourHeight,
}: NowIndicatorProps) {
  const [currentMinutes, setCurrentMinutes] = useState<number>(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setCurrentMinutes(now.getHours() * 60 + now.getMinutes());
    }, 30000); // update every 30s

    return () => clearInterval(interval);
  }, []);

  const offsetMinutes = currentMinutes - dayStartMinutes;
  const topPosition = (offsetMinutes / 60) * hourHeight;
  const timeText = minutesToTime(currentMinutes);

  return (
    <Box
      role="status"
      aria-label={`Horário atual: ${timeText}`}
      sx={{
        position: 'absolute',
        top: `${topPosition}px`,
        left: 0,
        right: 0,
        zIndex: 4,
        display: 'flex',
        alignItems: 'center',
        pointerEvents: 'none',
        transition: 'top 360ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {/* Time label — mono, quiet; the ember carries the color. */}
      <Box
        sx={(theme) => ({
          fontFamily: 'var(--font-kokyu-mono)',
          fontVariantNumeric: 'tabular-nums',
          fontSize: '0.6875rem',
          lineHeight: 1,
          paddingInline: 0.5,
          paddingBlock: 0.5,
          borderRadius: 1,
          color: themePalette(theme).kokyu.text.primary,
          backgroundColor: themePalette(theme).kokyu.background.default,
          zIndex: 2,
        })}
      >
        {timeText}
      </Box>

      {/* The ember — Kokyu's signature, marking "now". */}
      <KokyuEmber size={8} />

      {/* Indicator line */}
      <Box
        sx={{
          flex: 1,
          height: '1px',
          backgroundColor: hinokami[400],
          opacity: 0.6,
        }}
      />
    </Box>
  );
}
