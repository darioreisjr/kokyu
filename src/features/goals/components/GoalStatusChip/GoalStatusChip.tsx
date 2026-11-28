'use client';

import Chip from '@mui/material/Chip';

import { getGoalStatusLabel } from '../../constants/goalStatusLabels';
import type { GoalStatus } from '../../types';

export interface GoalStatusChipProps {
  status: GoalStatus;
}

/** Reuses the existing feedback semantic tokens — no new tokens needed for these 8 states (see `docs/goals.md`). The label always carries the meaning too, never color alone. */
export function GoalStatusChip({ status }: GoalStatusChipProps) {
  return (
    <Chip
      size="small"
      label={getGoalStatusLabel(status)}
      color={
        status === 'onTrack' || status === 'completed'
          ? 'success'
          : status === 'attention'
            ? 'warning'
            : status === 'atRisk'
              ? 'error'
              : 'default'
      }
    />
  );
}
