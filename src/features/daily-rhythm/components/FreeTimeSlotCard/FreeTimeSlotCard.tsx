'use client';

import AddCircleOutlineOutlinedIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { themePalette } from '@/design-system/theme/useThemePalette';
import type { FreeTimeSlot } from '@/shared/scheduling/types';
import { formatDurationDisplay } from '@/shared/scheduling/utils/timeHelpers';

export interface FreeTimeSlotCardProps {
  slot: FreeTimeSlot;
  onFillSlot: (slot: FreeTimeSlot) => void;
  compact?: boolean;
}

export function FreeTimeSlotCard({ slot, onFillSlot, compact = false }: FreeTimeSlotCardProps) {
  return (
    <Box
      sx={(theme) => {
        const palette = themePalette(theme);
        return {
          paddingBlock: compact ? 1.5 : 2,
          paddingInline: compact ? 2.5 : 3,
          borderRadius: 2,
          border: `1px dashed ${palette.kokyu.border.default}`,
          backgroundColor: 'transparent',
          transition:
            'background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms cubic-bezier(0.22, 1, 0.36, 1), color 150ms cubic-bezier(0.22, 1, 0.36, 1)',
          '&:hover': {
            borderColor: palette.kokyu.border.strong,
          },
        };
      }}
    >
      <Stack
        direction="row"
        spacing={1}
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Typography
            variant="caption"
            sx={(theme) => ({
              color: themePalette(theme).kokyu.text.secondary,
              fontFamily: 'var(--font-kokyu-mono)',
              fontVariantNumeric: 'tabular-nums',
            })}
          >
            {slot.startAt} - {slot.endAt} ({formatDurationDisplay(slot.duration)} livres)
          </Typography>
        </Stack>

        <Button
          size="small"
          variant="text"
          color="primary"
          startIcon={<AddCircleOutlineOutlinedIcon />}
          onClick={() => onFillSlot(slot)}
          sx={{ textTransform: 'none', fontSize: '0.75rem', py: 0.25 }}
        >
          Preencher este tempo
        </Button>
      </Stack>
    </Box>
  );
}
