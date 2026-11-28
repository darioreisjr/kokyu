'use client';

import PauseOutlinedIcon from '@mui/icons-material/PauseOutlined';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useEffect, useRef } from 'react';

import { KokyuButton, KokyuEmber } from '@/design-system/components';
import { themePalette } from '@/design-system/theme/useThemePalette';

import { useRestTimer } from '../../hooks/useRestTimer';
import { formatSecondsClock } from '../../utils/trainingFormatting';

export interface RestTimerBarProps {
  restEndAt: string | undefined;
  onAddSeconds: (seconds: number) => void;
  onSkip: () => void;
}

/** Sticky, compact — never a full-screen takeover. Announces only "Descanso concluído" once, not every tick (per the spec's own timer-accessibility rule). */
export function RestTimerBar({ restEndAt, onAddSeconds, onSkip }: RestTimerBarProps) {
  const { remainingSeconds, isResting } = useRestTimer(restEndAt);
  const wasResting = useRef(isResting);
  const announcementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (wasResting.current && !isResting && announcementRef.current) {
      announcementRef.current.textContent = 'Descanso concluído.';
    }
    wasResting.current = isResting;
  }, [isResting]);

  if (!restEndAt || !isResting) {
    return (
      <div
        ref={announcementRef}
        role="status"
        aria-live="polite"
        style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden' }}
      />
    );
  }

  return (
    <Box
      sx={(theme) => ({
        position: 'sticky',
        bottom: 0,
        zIndex: 1,
        borderRadius: 3,
        border: `1px solid ${themePalette(theme).kokyu.border.default}`,
        backgroundColor: themePalette(theme).kokyu.background.elevated,
        paddingBlock: 3,
        paddingInline: 4,
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.10)',
      })}
    >
      <div
        ref={announcementRef}
        role="status"
        aria-live="polite"
        style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden' }}
      />
      <Stack
        direction="row"
        spacing={1.5}
        sx={{ alignItems: 'center', justifyContent: 'space-between' }}
      >
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
          <KokyuEmber size={8} />
          <Typography
            component="p"
            sx={{
              fontFamily: 'var(--font-kokyu-mono)',
              fontVariantNumeric: 'tabular-nums',
              fontSize: '1.75rem',
              lineHeight: 1,
            }}
            aria-label={`Descanso: ${formatSecondsClock(remainingSeconds)} restantes`}
          >
            {formatSecondsClock(remainingSeconds)}
          </Typography>
          <Typography
            variant="labelSmall"
            sx={(theme) => ({ color: themePalette(theme).kokyu.text.secondary })}
          >
            Descanso
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1}>
          <KokyuButton size="small" variant="outlined" onClick={() => onAddSeconds(-15)}>
            -15s
          </KokyuButton>
          <KokyuButton size="small" variant="outlined" onClick={() => onAddSeconds(15)}>
            +15s
          </KokyuButton>
          <IconButton size="small" aria-label="Pular descanso" onClick={onSkip}>
            <PauseOutlinedIcon fontSize="small" />
          </IconButton>
        </Stack>
      </Stack>
    </Box>
  );
}
