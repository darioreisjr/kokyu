'use client';

import AddRoundedIcon from '@mui/icons-material/AddRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import { useTheme, type Theme } from '@mui/material/styles';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { addDays, endOfMonth, endOfWeek, startOfMonth, startOfWeek } from 'date-fns';
import type { MouseEvent } from 'react';
import { useMemo, useState } from 'react';

import { KokyuButton, KokyuDateField, KokyuEmber } from '@/design-system/components';
import { usePreferences } from '@/features/settings/providers/PreferencesProvider';
import { themePalette } from '@/design-system/theme/useThemePalette';
import { cardTokens } from '@/design-system/tokens/component';

import { usePrograms } from '../../hooks/usePrograms';
import { useScheduleEntries } from '../../hooks/useScheduleEntries';
import { trainingScheduleService } from '../../services/trainingScheduleService';
import type { TrainingScheduleEntry, TrainingScheduleEntryStatus } from '../../types';
import { fromDateKey, toDateKey } from '../../utils/dateHelpers';
import { ScheduleWorkoutDialog } from '../ScheduleWorkoutDialog/ScheduleWorkoutDialog';

type CalendarView = 'week' | 'month';

function getStatusAccentColor(status: TrainingScheduleEntryStatus, theme: Theme): string {
  const palette = themePalette(theme);
  switch (status) {
    case 'completed':
      return palette.kokyu.feedback.success;
    case 'planned':
    case 'rescheduled':
      return palette.kokyu.action.primary;
    case 'missed':
      return palette.kokyu.feedback.warning;
    case 'rest':
    case 'skipped':
    default:
      return palette.kokyu.text.muted;
  }
}

const STATUS_LABELS_PT: Record<TrainingScheduleEntryStatus, string> = {
  completed: 'concluído',
  planned: 'planejado',
  rescheduled: 'reagendado',
  missed: 'não realizado',
  rest: 'descanso',
  skipped: 'pulado',
};

function CalendarEventCard({
  entry,
  isDeloadWeek,
  onClick,
}: {
  entry: TrainingScheduleEntry;
  isDeloadWeek: boolean;
  onClick: (event: MouseEvent<HTMLElement>) => void;
}) {
  const isCompleted = entry.status === 'completed';

  return (
    <Box
      component="button"
      type="button"
      onClick={onClick}
      aria-label={`${entry.label} — ${STATUS_LABELS_PT[entry.status]}`}
      sx={(theme) => {
        const accent = getStatusAccentColor(entry.status, theme);
        const palette = themePalette(theme).kokyu;
        return {
          display: 'flex',
          flexDirection: 'column',
          gap: 0.25,
          padding: '6px 8px',
          borderRadius: '6px',
          backgroundColor: palette.surface.primary,
          border: `1px solid ${palette.border.subtle}`,
          borderLeft: `3px solid ${accent}`,
          font: 'inherit',
          cursor: 'pointer',
          textAlign: 'left',
          width: '100%',
          boxSizing: 'border-box',
          transition: 'all 0.15s ease',
          '&:hover': {
            backgroundColor: palette.background.subtle,
            borderColor: palette.border.strong,
            borderLeft: `3px solid ${accent}`,
            transform: 'translateY(-1px)',
          },
          '&:focus-visible': {
            outline: `2px solid ${palette.border.focus}`,
            outlineOffset: '2px',
          },
        };
      }}
    >
      <Box
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 0.5 }}
      >
        {entry.time ? (
          <Typography
            variant="labelSmall"
            sx={(theme) => ({
              fontFamily: 'var(--font-kokyu-mono)',
              fontVariantNumeric: 'tabular-nums',
              fontSize: '0.75rem',
              color: themePalette(theme).kokyu.text.secondary,
              lineHeight: 1.2,
            })}
          >
            {entry.time}
          </Typography>
        ) : null}
        {isCompleted ? (
          <CheckCircleOutlineRoundedIcon
            sx={(theme) => ({
              fontSize: 14,
              color: themePalette(theme).kokyu.feedback.success,
              ml: 'auto',
            })}
          />
        ) : null}
      </Box>
      <Typography
        variant="labelSmall"
        sx={(theme) => ({
          fontWeight: 600,
          fontSize: '0.8125rem',
          lineHeight: 1.25,
          color: themePalette(theme).kokyu.text.primary,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          textDecoration: entry.status === 'skipped' ? 'line-through' : 'none',
          opacity: entry.status === 'skipped' ? 0.6 : 1,
        })}
      >
        {entry.label}
      </Typography>
      {isDeloadWeek ? (
        <Typography
          variant="labelSmall"
          sx={(theme) => ({
            fontSize: '0.6875rem',
            color: themePalette(theme).kokyu.text.muted,
            lineHeight: 1.2,
          })}
        >
          Redução de carga
        </Typography>
      ) : null}
    </Box>
  );
}

function MonthEventPill({
  entry,
  onClick,
}: {
  entry: TrainingScheduleEntry;
  onClick: (event: MouseEvent<HTMLElement>) => void;
}) {
  return (
    <Box
      component="button"
      type="button"
      onClick={onClick}
      aria-label={`${entry.label} — ${STATUS_LABELS_PT[entry.status]}`}
      sx={(theme) => {
        const accent = getStatusAccentColor(entry.status, theme);
        const palette = themePalette(theme).kokyu;
        return {
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          padding: '2px 6px',
          borderRadius: '4px',
          backgroundColor: palette.surface.primary,
          border: 'none',
          borderLeft: `2.5px solid ${accent}`,
          font: 'inherit',
          textAlign: 'left',
          width: '100%',
          cursor: 'pointer',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          boxSizing: 'border-box',
          '&:hover': {
            backgroundColor: palette.background.subtle,
          },
          '&:focus-visible': {
            outline: `2px solid ${palette.border.focus}`,
            outlineOffset: '1px',
          },
        };
      }}
    >
      <Typography
        variant="labelSmall"
        sx={(theme) => ({
          fontSize: '0.6875rem',
          fontWeight: 600,
          color: themePalette(theme).kokyu.text.primary,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        })}
      >
        {entry.time ? `${entry.time} ` : ''}
        {entry.label}
      </Typography>
    </Box>
  );
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatPeriodLabel(daysInView: Date[], view: CalendarView, referenceDate: Date): string {
  if (view === 'month') {
    const raw = referenceDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    return capitalize(raw);
  }

  if (daysInView.length === 0) return '';
  const first = daysInView[0]!;
  const last = daysInView[daysInView.length - 1]!;

  const firstMonth = first.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
  const lastMonth = last.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
  const firstYear = first.getFullYear();
  const lastYear = last.getFullYear();

  if (first.getMonth() === last.getMonth() && firstYear === lastYear) {
    const raw = first.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    return capitalize(raw);
  }

  if (firstYear === lastYear) {
    return `${capitalize(firstMonth)} – ${capitalize(lastMonth)} de ${firstYear}`;
  }

  return `${capitalize(firstMonth)} ${firstYear} – ${capitalize(lastMonth)} ${lastYear}`;
}

export function TrainingCalendarPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { preferences } = usePreferences();
  const weekStartsOn = preferences.locale.weekStartsOn;

  const [referenceDate, setReferenceDate] = useState(() => new Date());
  const [view, setView] = useState<CalendarView>('week');
  const [scheduleDialog, setScheduleDialog] = useState<{ open: boolean; date?: Date }>({
    open: false,
  });
  const [rescheduleTarget, setRescheduleTarget] = useState<TrainingScheduleEntry | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState<Date | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<{
    el: HTMLElement;
    entry: TrainingScheduleEntry;
  } | null>(null);

  const range = useMemo(() => {
    if (isMobile)
      return { from: toDateKey(referenceDate), to: toDateKey(addDays(referenceDate, 13)) };
    if (view === 'week') {
      const start = startOfWeek(referenceDate, { weekStartsOn });
      return { from: toDateKey(start), to: toDateKey(addDays(start, 6)) };
    }
    const gridStart = startOfWeek(startOfMonth(referenceDate), { weekStartsOn });
    const gridEnd = endOfWeek(endOfMonth(referenceDate), { weekStartsOn });
    return { from: toDateKey(gridStart), to: toDateKey(gridEnd) };
  }, [isMobile, view, referenceDate, weekStartsOn]);

  const { entries, reload } = useScheduleEntries(range);
  const { programs } = usePrograms();

  const entriesByDate = useMemo(() => {
    const map = new Map<string, TrainingScheduleEntry[]>();
    for (const entry of entries) {
      const list = map.get(entry.date) ?? [];
      list.push(entry);
      map.set(entry.date, list);
    }
    return map;
  }, [entries]);

  const deloadWeekIds = useMemo(() => {
    const ids = new Set<string>();
    for (const program of programs) {
      for (const block of program.blocks) {
        for (const week of block.weeks) {
          if (week.isDeload) ids.add(week.id);
        }
      }
    }
    return ids;
  }, [programs]);

  function isDeload(entry: TrainingScheduleEntry): boolean {
    return Boolean(entry.programWeekId && deloadWeekIds.has(entry.programWeekId));
  }

  function closeMenu() {
    setMenuAnchor(null);
  }

  async function handleSkip() {
    if (!menuAnchor) return;
    await trainingScheduleService.skipScheduledWorkout(menuAnchor.entry.id);
    reload();
    closeMenu();
  }

  function handleStartReschedule() {
    if (!menuAnchor) return;
    setRescheduleTarget(menuAnchor.entry);
    setRescheduleDate(fromDateKey(menuAnchor.entry.date));
    closeMenu();
  }

  async function confirmReschedule() {
    if (!rescheduleTarget || !rescheduleDate) return;
    await trainingScheduleService.rescheduleWorkout(rescheduleTarget.id, toDateKey(rescheduleDate));
    setRescheduleTarget(null);
    reload();
  }

  const daysInView = useMemo(() => {
    const days: Date[] = [];
    let cursor = fromDateKey(range.from);
    const end = fromDateKey(range.to);
    while (cursor <= end) {
      days.push(cursor);
      cursor = addDays(cursor, 1);
    }
    return days;
  }, [range]);

  const periodLabel = useMemo(
    () => formatPeriodLabel(daysInView, view, referenceDate),
    [daysInView, view, referenceDate],
  );

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-end' } }}
      >
        <Stack spacing={0.5}>
          <Typography variant="h2" component="h1">
            Calendário
          </Typography>
          <Typography
            variant="body1"
            sx={(innerTheme) => ({ color: themePalette(innerTheme).kokyu.text.secondary })}
          >
            Treinos planejados, concluídos e dias de descanso.
          </Typography>
        </Stack>
        <KokyuButton
          variant="contained"
          startIcon={<AddRoundedIcon />}
          onClick={() => setScheduleDialog({ open: true })}
        >
          Planejar treino
        </KokyuButton>
      </Stack>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          alignItems: { sm: 'center' },
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          rowGap: 1.5,
        }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 1 }}
        >
          <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
            <IconButton
              size="small"
              aria-label="Período anterior"
              onClick={() =>
                setReferenceDate((current) => addDays(current, view === 'month' ? -30 : -7))
              }
            >
              <ChevronLeftRoundedIcon />
            </IconButton>
            <KokyuButton size="small" variant="text" onClick={() => setReferenceDate(new Date())}>
              Hoje
            </KokyuButton>
            <IconButton
              size="small"
              aria-label="Próximo período"
              onClick={() =>
                setReferenceDate((current) => addDays(current, view === 'month' ? 30 : 7))
              }
            >
              <ChevronRightRoundedIcon />
            </IconButton>
          </Stack>

          <Typography
            variant="h3"
            component="h2"
            sx={(innerTheme) => ({
              fontSize: { xs: '1.125rem', sm: '1.25rem' },
              fontWeight: 600,
              color: themePalette(innerTheme).kokyu.text.primary,
            })}
          >
            {periodLabel}
          </Typography>

          <Typography
            variant="body2"
            sx={(innerTheme) => ({
              color: themePalette(innerTheme).kokyu.text.secondary,
              display: { xs: 'none', md: 'inline-block' },
            })}
          >
            ·{' '}
            {entries.length === 0
              ? 'Nenhum treino agendado'
              : `${entries.length} ${entries.length === 1 ? 'treino agendado' : 'treinos agendados'}`}
          </Typography>
        </Stack>
        {!isMobile ? (
          <ToggleButtonGroup
            value={view}
            exclusive
            onChange={(_event, next: CalendarView | null) => next && setView(next)}
            size="small"
            aria-label="Visualização do calendário"
          >
            <ToggleButton value="week">Semana</ToggleButton>
            <ToggleButton value="month">Mês</ToggleButton>
          </ToggleButtonGroup>
        ) : null}
      </Stack>

      {isMobile ? (
        <Stack spacing={1.5}>
          {daysInView.map((day) => {
            const dayKey = toDateKey(day);
            const dayEntries = entriesByDate.get(dayKey) ?? [];
            return (
              <Stack
                key={dayKey}
                spacing={1}
                sx={(innerTheme) => ({
                  borderRadius: cardTokens.radius,
                  border: `1px solid ${themePalette(innerTheme).kokyu.border.subtle}`,
                  padding: 1.5,
                })}
              >
                <Typography variant="labelMedium">
                  {day.toLocaleDateString('pt-BR', {
                    weekday: 'long',
                    day: '2-digit',
                    month: '2-digit',
                  })}
                </Typography>
                {dayEntries.length === 0 ? (
                  <Typography
                    variant="body2"
                    sx={(innerTheme) => ({ color: themePalette(innerTheme).kokyu.text.secondary })}
                  >
                    Nada planejado
                  </Typography>
                ) : (
                  <Stack spacing={1} sx={{ width: '100%' }}>
                    {dayEntries.map((entry) => (
                      <Box key={entry.id} onClick={(e) => e.stopPropagation()}>
                        <CalendarEventCard
                          entry={entry}
                          isDeloadWeek={isDeload(entry)}
                          onClick={(event) => setMenuAnchor({ el: event.currentTarget, entry })}
                        />
                      </Box>
                    ))}
                  </Stack>
                )}
              </Stack>
            );
          })}
        </Stack>
      ) : view === 'week' ? (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 1.5 }}>
          {daysInView.map((day) => {
            const dayKey = toDateKey(day);
            const dayEntries = entriesByDate.get(dayKey) ?? [];
            const isToday = dayKey === toDateKey(new Date());
            return (
              <Stack
                key={dayKey}
                spacing={1}
                onClick={() => setScheduleDialog({ open: true, date: day })}
                sx={(innerTheme) => ({
                  borderRadius: cardTokens.radius,
                  border: `1px solid ${
                    isToday
                      ? themePalette(innerTheme).kokyu.action.primaryText
                      : themePalette(innerTheme).kokyu.border.subtle
                  }`,
                  backgroundColor: isToday
                    ? themePalette(innerTheme).kokyu.surface.primary
                    : 'transparent',
                  padding: 1.5,
                  minHeight: 150,
                  cursor: 'pointer',
                  transition: 'background-color 0.15s ease, border-color 0.15s ease',
                  '&:hover': {
                    backgroundColor: themePalette(innerTheme).kokyu.background.subtle,
                    borderColor: themePalette(innerTheme).kokyu.border.strong,
                  },
                })}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <Typography
                      variant="labelSmall"
                      sx={(innerTheme) => ({
                        color: isToday
                          ? themePalette(innerTheme).kokyu.action.primaryText
                          : themePalette(innerTheme).kokyu.text.secondary,
                        fontWeight: isToday ? 600 : 500,
                        textTransform: 'capitalize',
                      })}
                    >
                      {day.toLocaleDateString('pt-BR', { weekday: 'short' })}
                    </Typography>
                    <Typography
                      variant="labelMedium"
                      sx={(innerTheme) => ({
                        fontFamily: 'var(--font-kokyu-mono)',
                        fontVariantNumeric: 'tabular-nums',
                        fontWeight: isToday ? 700 : 500,
                        color: isToday
                          ? themePalette(innerTheme).kokyu.action.primaryText
                          : themePalette(innerTheme).kokyu.text.primary,
                      })}
                    >
                      {day.getDate()}
                    </Typography>
                    {isToday ? <KokyuEmber size={6} /> : null}
                  </Box>
                  <IconButton
                    size="small"
                    aria-label={`Planejar treino em ${dayKey}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setScheduleDialog({ open: true, date: day });
                    }}
                    sx={(innerTheme) => ({
                      padding: 0.25,
                      color: themePalette(innerTheme).kokyu.text.secondary,
                      opacity: { xs: 1, sm: 0 },
                      transition: 'opacity 0.15s ease-in-out',
                      '.MuiStack-root:hover &': { opacity: 1 },
                      '&:hover': {
                        color: themePalette(innerTheme).kokyu.action.primaryText,
                        backgroundColor: themePalette(innerTheme).kokyu.background.paper,
                      },
                    })}
                  >
                    <AddRoundedIcon sx={{ fontSize: 18 }} />
                  </IconButton>
                </Box>
                <Stack spacing={0.75} sx={{ flex: 1 }}>
                  {dayEntries.map((entry) => (
                    <Box key={entry.id} onClick={(e) => e.stopPropagation()}>
                      <CalendarEventCard
                        entry={entry}
                        isDeloadWeek={isDeload(entry)}
                        onClick={(event) => setMenuAnchor({ el: event.currentTarget, entry })}
                      />
                    </Box>
                  ))}
                </Stack>
              </Stack>
            );
          })}
        </Box>
      ) : (
        <Stack spacing={1}>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 1 }}>
            {daysInView.slice(0, 7).map((day) => (
              <Typography
                key={day.toISOString()}
                variant="labelSmall"
                sx={(innerTheme) => ({
                  color: themePalette(innerTheme).kokyu.text.secondary,
                  fontWeight: 600,
                  textAlign: 'center',
                  textTransform: 'capitalize',
                  py: 0.5,
                })}
              >
                {day.toLocaleDateString('pt-BR', { weekday: 'short' })}
              </Typography>
            ))}
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 1 }}>
            {daysInView.map((day) => {
              const dayKey = toDateKey(day);
              const dayEntries = entriesByDate.get(dayKey) ?? [];
              const isCurrentMonth = day.getMonth() === referenceDate.getMonth();
              const isToday = dayKey === toDateKey(new Date());
              return (
                <Stack
                  key={dayKey}
                  spacing={0.5}
                  onClick={() => setScheduleDialog({ open: true, date: day })}
                  sx={(innerTheme) => ({
                    borderRadius: cardTokens.radius,
                    border: `1px solid ${
                      isToday
                        ? themePalette(innerTheme).kokyu.action.primaryText
                        : themePalette(innerTheme).kokyu.border.subtle
                    }`,
                    backgroundColor: isToday
                      ? themePalette(innerTheme).kokyu.surface.primary
                      : 'transparent',
                    padding: 1,
                    minHeight: 96,
                    opacity: isCurrentMonth ? 1 : 0.4,
                    cursor: 'pointer',
                    transition: 'background-color 0.15s ease, border-color 0.15s ease',
                    '&:hover': {
                      backgroundColor: themePalette(innerTheme).kokyu.background.subtle,
                      borderColor: themePalette(innerTheme).kokyu.border.strong,
                    },
                  })}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Typography
                      variant="labelSmall"
                      sx={(innerTheme) => ({
                        fontWeight: isToday ? 700 : 500,
                        color: isToday
                          ? themePalette(innerTheme).kokyu.action.primaryText
                          : 'inherit',
                      })}
                    >
                      {day.getDate()}
                    </Typography>
                    {isToday ? <KokyuEmber size={5} /> : null}
                  </Box>
                  {dayEntries.slice(0, 2).map((entry) => (
                    <Box key={entry.id} onClick={(e) => e.stopPropagation()}>
                      <MonthEventPill
                        entry={entry}
                        onClick={(event) => setMenuAnchor({ el: event.currentTarget, entry })}
                      />
                    </Box>
                  ))}
                  {dayEntries.length > 2 ? (
                    <Typography
                      variant="labelSmall"
                      sx={(innerTheme) => ({
                        color: themePalette(innerTheme).kokyu.text.secondary,
                      })}
                    >
                      +{dayEntries.length - 2} mais
                    </Typography>
                  ) : null}
                </Stack>
              );
            })}
          </Box>
        </Stack>
      )}

      <Menu anchorEl={menuAnchor?.el} open={Boolean(menuAnchor)} onClose={closeMenu}>
        <MenuItem onClick={handleStartReschedule}>Reagendar</MenuItem>
        {menuAnchor &&
        (menuAnchor.entry.status === 'planned' || menuAnchor.entry.status === 'missed') ? (
          <MenuItem onClick={handleSkip}>Pular</MenuItem>
        ) : null}
      </Menu>

      <Dialog
        open={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Reagendar treino</DialogTitle>
        <DialogContent>
          <KokyuDateField label="Nova data" value={rescheduleDate} onChange={setRescheduleDate} />
        </DialogContent>
        <DialogActions>
          <KokyuButton variant="text" onClick={() => setRescheduleTarget(null)}>
            Cancelar
          </KokyuButton>
          <KokyuButton variant="contained" onClick={confirmReschedule}>
            Mover para outra data
          </KokyuButton>
        </DialogActions>
      </Dialog>

      <ScheduleWorkoutDialog
        open={scheduleDialog.open}
        onClose={() => setScheduleDialog({ open: false })}
        onScheduled={reload}
        initialDate={scheduleDialog.date}
      />
    </Stack>
  );
}
