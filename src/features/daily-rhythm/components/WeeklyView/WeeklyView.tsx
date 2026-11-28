'use client';

import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { format, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale/pt-BR';
import { useState } from 'react';
import { fromDateKey } from '@/features/leisure/utils/dateHelpers';
import { KokyuEmber } from '@/design-system/components';
import { themePalette } from '@/design-system/theme/useThemePalette';
import type { ScheduleEntry } from '@/shared/scheduling/types';
import { useWeeklyRhythm } from '../../hooks/useWeeklyRhythm';
import type { DayScheduleSummary } from '../../services/weeklyPlanningService';
import { ScheduleEntryCard } from '../ScheduleEntryCard/ScheduleEntryCard';
import { WeeklyPlanningDialog } from '../WeeklyPlanningDialog/WeeklyPlanningDialog';

export function WeeklyView() {
  const {
    currentWeekStart,
    weeklyData,
    isLoading,
    goToPreviousWeek,
    goToNextWeek,
    goToCurrentWeek,
    refreshWeekly,
  } = useWeeklyRhythm();

  const [weeklyPlanOpen, setWeeklyPlanOpen] = useState(false);

  const startFormatted = format(currentWeekStart, "d 'de' MMMM", { locale: ptBR });
  const daysList: DayScheduleSummary[] = weeklyData?.days ?? [];

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header controls */}
      <Stack
        direction="row"
        sx={{
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <IconButton size="small" onClick={goToPreviousWeek} aria-label="Semana anterior">
            <ChevronLeftRoundedIcon />
          </IconButton>

          <Button
            size="small"
            variant="outlined"
            onClick={goToCurrentWeek}
            sx={{ textTransform: 'none' }}
          >
            Esta semana
          </Button>

          <IconButton size="small" onClick={goToNextWeek} aria-label="Próxima semana">
            <ChevronRightRoundedIcon />
          </IconButton>

          <Typography variant="h6" sx={{ fontWeight: 500, ml: 1 }}>
            Semana de {startFormatted}
          </Typography>
        </Stack>

        <Button
          variant="contained"
          color="primary"
          onClick={() => setWeeklyPlanOpen(true)}
          sx={{ textTransform: 'none', fontWeight: 500 }}
        >
          Planejar semana
        </Button>
      </Stack>

      {/* Week Multi-column Grid */}
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress size={36} />
        </Box>
      ) : (
        <Grid container spacing={1.5} columns={{ xs: 1, sm: 2, md: 7 }}>
          {daysList.map((daySummary: DayScheduleSummary) => {
            const dateObj = fromDateKey(daySummary.date);
            const isDayToday = isToday(dateObj);
            const dayEntries = daySummary.entries;

            const dayName = format(dateObj, 'EEE', { locale: ptBR });
            const dayNum = format(dateObj, 'd');

            return (
              <Grid size={{ xs: 1, sm: 1, md: 1 }} key={daySummary.date}>
                <Box
                  sx={(theme) => ({
                    p: 2,
                    borderRadius: 3,
                    backgroundColor: isDayToday
                      ? themePalette(theme).kokyu.surface.primary
                      : 'transparent',
                    border: `1px solid ${
                      isDayToday
                        ? themePalette(theme).kokyu.border.strong
                        : themePalette(theme).kokyu.border.default
                    }`,
                    minHeight: 480,
                    display: 'flex',
                    flexDirection: 'column',
                  })}
                >
                  {/* Column Day Header */}
                  <Box
                    sx={{
                      textAlign: 'center',
                      pb: 1.5,
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                      mb: 1.5,
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={(theme) => ({
                        textTransform: 'capitalize',
                        display: 'block',
                        color: themePalette(theme).kokyu.text.secondary,
                      })}
                    >
                      {dayName}
                    </Typography>
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{ alignItems: 'center', justifyContent: 'center' }}
                    >
                      {isDayToday ? <KokyuEmber size={6} /> : null}
                      <Typography
                        variant="subtitle2"
                        sx={{
                          fontWeight: 500,
                          fontFamily: 'var(--font-kokyu-mono)',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {dayNum}
                      </Typography>
                    </Stack>
                  </Box>

                  {/* Day Entries */}
                  <Stack spacing={1} sx={{ flex: 1 }}>
                    {dayEntries.length === 0 ? (
                      <Typography
                        variant="caption"
                        sx={(theme) => ({
                          color: themePalette(theme).kokyu.text.secondary,
                          textAlign: 'center',
                          mt: 4,
                          display: 'block',
                        })}
                      >
                        Livre
                      </Typography>
                    ) : (
                      dayEntries.map((entry: ScheduleEntry) => (
                        <ScheduleEntryCard key={entry.id} entry={entry} compact tile />
                      ))
                    )}
                  </Stack>
                </Box>
              </Grid>
            );
          })}
        </Grid>
      )}

      <WeeklyPlanningDialog
        open={weeklyPlanOpen}
        onClose={() => setWeeklyPlanOpen(false)}
        onPlanningComplete={refreshWeekly}
      />
    </Box>
  );
}
