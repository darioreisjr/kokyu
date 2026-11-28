'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

import { useEffectiveReducedMotion } from '../../providers/MotionPreferenceProvider';
import { themePalette } from '../../theme/useThemePalette';
import { hinokami } from '../../tokens/primitives/colors';

export interface KokyuBreathTimerProps {
  /** The figure in the center — e.g. `24:13`. Rendered in mono with tabular numerals. */
  time: string;
  /** 0–1: how much of the planned block has passed. Omit for an open-ended (count-up) timer. */
  progress?: number;
  /** Breathes only while running, so a paused timer reads as still. */
  running?: boolean;
  /** Optional quiet line under the figure, e.g. "de 25 min". */
  caption?: ReactNode;
  /** Outer diameter in px. @default 240 */
  size?: number;
  /** Accessible description of the timer, read instead of the drawing. */
  ariaLabel?: string;
}

const VIEW = 240;
const CENTER = VIEW / 2;
const TRACK_RADIUS = 108;
const CIRCUMFERENCE = 2 * Math.PI * TRACK_RADIUS;

/**
 * The execution moment — Focus mode, the routine player, rest between
 * sets. The logo's ink rings at full size: a hairline track, the elapsed
 * arc in the accent with the ember riding its head, and the time in mono
 * at the center. While running, the innermost ring breathes slowly — the
 * one place in Kokyu where a loop means something (a live timer), and it
 * stops under reduced motion.
 */
export function KokyuBreathTimer({
  time,
  progress,
  running = false,
  caption,
  size = 240,
  ariaLabel,
}: KokyuBreathTimerProps) {
  const shouldReduceMotion = useEffectiveReducedMotion();
  const clamped = progress === undefined ? undefined : Math.min(1, Math.max(0, progress));
  const angle = clamped === undefined ? 0 : clamped * 2 * Math.PI - Math.PI / 2;
  const emberX = CENTER + TRACK_RADIUS * Math.cos(angle);
  const emberY = CENTER + TRACK_RADIUS * Math.sin(angle);

  return (
    <Box
      role="timer"
      aria-label={ariaLabel}
      sx={{ position: 'relative', width: size, height: size, flexShrink: 0 }}
    >
      <Box
        component="svg"
        viewBox={`0 0 ${VIEW} ${VIEW}`}
        aria-hidden="true"
        sx={(theme) => {
          const palette = themePalette(theme);
          return {
            display: 'block',
            width: '100%',
            height: '100%',
            overflow: 'visible',
            '& .track': { stroke: palette.kokyu.border.default },
            '& .ring': { stroke: palette.kokyu.border.subtle },
            '& .arc': {
              stroke: palette.kokyu.action.primary,
              transition: 'stroke-dashoffset 1s linear',
            },
            '& .breath': {
              stroke: palette.kokyu.border.default,
              transformOrigin: 'center',
              transformBox: 'fill-box',
              animation:
                running && !shouldReduceMotion
                  ? 'kokyu-breathe-slow 8s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite'
                  : 'none',
            },
          };
        }}
      >
        <circle className="ring" cx={CENTER} cy={CENTER} r={92} fill="none" strokeWidth="1" />
        <circle className="breath" cx={CENTER} cy={CENTER} r={76} fill="none" strokeWidth="1" />
        <circle
          className="track"
          cx={CENTER}
          cy={CENTER}
          r={TRACK_RADIUS}
          fill="none"
          strokeWidth="2"
        />
        {clamped !== undefined ? (
          <>
            <circle
              className="arc"
              cx={CENTER}
              cy={CENTER}
              r={TRACK_RADIUS}
              fill="none"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - clamped)}
              transform={`rotate(-90 ${CENTER} ${CENTER})`}
            />
            <circle cx={emberX} cy={emberY} r={5} fill={hinokami[400]} />
          </>
        ) : (
          <circle cx={CENTER} cy={CENTER - TRACK_RADIUS} r={5} fill={hinokami[400]} />
        )}
      </Box>
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 0.5,
        }}
      >
        <Typography
          component="span"
          sx={{
            fontFamily: 'var(--font-kokyu-mono)',
            fontVariantNumeric: 'tabular-nums',
            fontWeight: 400,
            fontSize: size >= 200 ? '3rem' : '2rem',
            lineHeight: 1,
            letterSpacing: '-0.02em',
          }}
        >
          {time}
        </Typography>
        {caption ? (
          <Typography
            component="span"
            variant="caption"
            sx={(theme) => ({ color: themePalette(theme).kokyu.text.muted })}
          >
            {caption}
          </Typography>
        ) : null}
      </Box>
    </Box>
  );
}
