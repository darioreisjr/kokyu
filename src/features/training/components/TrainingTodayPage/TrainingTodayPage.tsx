'use client';

import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import FitnessCenterOutlinedIcon from '@mui/icons-material/FitnessCenterOutlined';
import PlayArrowOutlinedIcon from '@mui/icons-material/PlayArrowOutlined';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { addDays } from 'date-fns';
import NextLink from 'next/link';
import { useMemo, useState } from 'react';

import { KokyuButton, EmptyState } from '@/design-system/components';
import { themePalette } from '@/design-system/theme/useThemePalette';
import { cardTokens } from '@/design-system/tokens/component';

import { muscleGroupLabels } from '../../constants/muscleGroups';
import { trainingRoutes } from '../../constants/trainingRoutes';
import { useExercises } from '../../hooks/useExercises';
import { useRoutines } from '../../hooks/useRoutines';
import { useScheduleEntries } from '../../hooks/useScheduleEntries';
import { useStartWorkout } from '../../hooks/useStartWorkout';
import { toDateKey } from '../../utils/dateHelpers';
import { formatDurationMinutes } from '../../utils/trainingFormatting';
import { ActiveSessionBanner } from '../ActiveSessionBanner/ActiveSessionBanner';
import { ActiveSessionConflictDialog } from '../ActiveSessionConflictDialog/ActiveSessionConflictDialog';
import { TrainingPreferencesDrawer } from '../TrainingPreferencesDrawer/TrainingPreferencesDrawer';

export function TrainingTodayPage() {
  const [today] = useState(() => new Date());
  const todayKey = toDateKey(today);
  const range = useMemo(
    () => ({ from: todayKey, to: toDateKey(addDays(today, 14)) }),
    [today, todayKey],
  );
  const { status, entries } = useScheduleEntries(range);
  const { routines } = useRoutines();
  const { exercises } = useExercises();
  const startWorkout = useStartWorkout();
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  const routineById = useMemo(
    () => new Map(routines.map((routine) => [routine.id, routine] as const)),
    [routines],
  );
  const exerciseById = useMemo(
    () => new Map(exercises.map((exercise) => [exercise.id, exercise] as const)),
    [exercises],
  );
  const todaysEntries = entries.filter((entry) => entry.date === todayKey);
  // If more than one entry lands on today (e.g. the user planned something in addition to a
  // recurring program slot), a still-actionable `planned` one always wins over anything the user
  // already resolved (skipped/completed/rest) — never re-surface a workout as startable once it's
  // been explicitly skipped.
  const todayEntry = todaysEntries.find((entry) => entry.status === 'planned') ?? todaysEntries[0];
  const nextEntry = entries
    .filter((entry) => entry.date > todayKey && entry.status === 'planned')
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const todayRoutine = todayEntry?.routineId ? routineById.get(todayEntry.routineId) : undefined;
  const hasRoutines = routines.length > 0;

  return (
    <Stack spacing={3}>
      <Stack
        direction="row"
        spacing={1}
        sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}
      >
        <Stack spacing={0.5}>
          <Typography variant="h2" component="h1">
            Treinamento
          </Typography>
          <Typography
            variant="body1"
            sx={(theme) => ({ color: themePalette(theme).kokyu.text.secondary })}
          >
            Planeje, registre e acompanhe sua evolução.
          </Typography>
        </Stack>
        <IconButton aria-label="Preferências de treino" onClick={() => setPreferencesOpen(true)}>
          <SettingsOutlinedIcon />
        </IconButton>
      </Stack>

      <ActiveSessionBanner />

      {status === 'loading' ? (
        <Skeleton variant="rounded" height={140} />
      ) : todayEntry?.status === 'rest' ? (
        <Box
          sx={(theme) => ({
            borderRadius: cardTokens.radius,
            border: `1px solid ${themePalette(theme).kokyu.border.subtle}`,
            padding: 3,
          })}
        >
          <Stack spacing={1.5}>
            <Typography variant="labelLarge">Hoje é dia de descanso.</Typography>
            <Typography
              variant="body2"
              sx={(theme) => ({ color: themePalette(theme).kokyu.text.secondary })}
            >
              Aproveite para recuperar o corpo. Se quiser treinar mesmo assim, você pode iniciar um
              treino avulso.
            </Typography>
            <KokyuButton
              variant="outlined"
              startIcon={<FitnessCenterOutlinedIcon />}
              onClick={() => startWorkout.requestStartFree()}
              sx={{ alignSelf: 'flex-start' }}
            >
              Iniciar treino livre
            </KokyuButton>
          </Stack>
        </Box>
      ) : todayEntry?.status === 'completed' ? (
        <Box
          sx={(theme) => ({
            borderRadius: cardTokens.radius,
            border: `1px solid ${themePalette(theme).kokyu.border.subtle}`,
            backgroundColor: themePalette(theme).kokyu.surface.primary,
            padding: 3,
          })}
        >
          <Stack spacing={1.5}>
            <Typography
              variant="labelSmall"
              sx={(theme) => ({
                color: themePalette(theme).kokyu.feedback.success,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                fontWeight: 600,
              })}
            >
              ✓ Treino concluído
            </Typography>
            <Typography variant="displaySmall" component="h2">
              {todayEntry.label}
            </Typography>
            <Typography
              variant="body2"
              sx={(theme) => ({ color: themePalette(theme).kokyu.text.secondary })}
            >
              Parabéns! Você completou sua meta de treino para hoje.
            </Typography>
            {todayEntry.sessionId ? (
              <KokyuButton
                variant="outlined"
                component={NextLink}
                href={trainingRoutes.session(todayEntry.sessionId)}
                sx={{ alignSelf: 'flex-start', mt: 0.5 }}
              >
                Ver resumo
              </KokyuButton>
            ) : null}
          </Stack>
        </Box>
      ) : todayEntry?.status === 'planned' && todayRoutine ? (
        <Box
          sx={(theme) => ({
            borderRadius: cardTokens.radius,
            border: `1px solid ${themePalette(theme).kokyu.border.subtle}`,
            backgroundColor: themePalette(theme).kokyu.surface.primary,
            padding: { xs: 2.5, sm: 3 },
          })}
        >
          <Stack spacing={2.5}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-start' } }}
            >
              <Stack spacing={0.5}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <Typography
                    variant="labelSmall"
                    sx={(theme) => ({
                      color: themePalette(theme).kokyu.action.primaryText,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      fontWeight: 600,
                    })}
                  >
                    Treino de hoje
                  </Typography>
                  {todayEntry.time ? (
                    <Typography
                      variant="labelSmall"
                      sx={(theme) => ({ color: themePalette(theme).kokyu.text.muted })}
                    >
                      · {todayEntry.time}
                    </Typography>
                  ) : null}
                </Stack>
                <Typography variant="displaySmall" component="h2">
                  {todayRoutine.name}
                </Typography>
                <Typography
                  variant="body2"
                  sx={(theme) => ({ color: themePalette(theme).kokyu.text.secondary })}
                >
                  {todayRoutine.exercises.length} exercícios
                  {todayRoutine.estimatedDurationMinutes
                    ? ` · aprox. ${formatDurationMinutes(todayRoutine.estimatedDurationMinutes * 60)}`
                    : ''}
                </Typography>
              </Stack>

              {todayRoutine.muscleGroups.length > 0 ? (
                <Stack direction="row" spacing={0.75} sx={{ flexWrap: 'wrap', rowGap: 0.75 }}>
                  {todayRoutine.muscleGroups.map((muscle) => (
                    <Chip
                      key={muscle}
                      label={muscleGroupLabels[muscle]}
                      size="small"
                      variant="outlined"
                    />
                  ))}
                </Stack>
              ) : null}
            </Stack>

            {todayRoutine.exercises.length > 0 ? (
              <Box
                sx={(theme) => ({
                  backgroundColor: themePalette(theme).kokyu.background.subtle,
                  borderRadius: cardTokens.radius,
                  padding: 2,
                })}
              >
                <Typography
                  variant="labelSmall"
                  sx={(theme) => ({
                    color: themePalette(theme).kokyu.text.secondary,
                    display: 'block',
                    mb: 1.5,
                  })}
                >
                  Exercícios previstos:
                </Typography>
                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
                  {todayRoutine.exercises.slice(0, 5).map((re, index) => {
                    const exercise = exerciseById.get(re.exerciseId);
                    const name = exercise?.name ?? `Exercício ${index + 1}`;
                    const setsCount = re.sets.length;
                    return (
                      <Chip
                        key={re.id}
                        label={`${name} (${setsCount}x)`}
                        size="small"
                        sx={(theme) => ({
                          backgroundColor: themePalette(theme).kokyu.surface.primary,
                          border: `1px solid ${themePalette(theme).kokyu.border.subtle}`,
                          color: themePalette(theme).kokyu.text.primary,
                        })}
                      />
                    );
                  })}
                  {todayRoutine.exercises.length > 5 ? (
                    <Chip
                      label={`+${todayRoutine.exercises.length - 5} exercícios`}
                      size="small"
                      variant="outlined"
                    />
                  ) : null}
                </Stack>
              </Box>
            ) : null}

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, pt: 0.5 }}
            >
              <Stack direction="row" spacing={1.5} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
                <KokyuButton
                  variant="contained"
                  startIcon={<PlayArrowOutlinedIcon />}
                  onClick={() => startWorkout.requestStartRoutine(todayRoutine, exercises)}
                >
                  Iniciar treino
                </KokyuButton>
                <KokyuButton
                  variant="outlined"
                  component={NextLink}
                  href={trainingRoutes.routine(todayRoutine.id)}
                >
                  Ver detalhes
                </KokyuButton>
              </Stack>
              <KokyuButton
                variant="text"
                size="small"
                startIcon={<FitnessCenterOutlinedIcon />}
                onClick={() => startWorkout.requestStartFree()}
              >
                Fazer treino livre
              </KokyuButton>
            </Stack>
          </Stack>
        </Box>
      ) : (
        <EmptyState
          icon={FitnessCenterOutlinedIcon}
          title="Hoje está livre na sua agenda"
          description={
            hasRoutines
              ? 'Aproveite para descansar e recuperar os músculos, ou escolha uma rotina se desejar treinar hoje.'
              : 'Você ainda não possui rotinas cadastradas. Crie sua primeira rotina ou inicie um treino livre agora.'
          }
          action={
            <Stack
              direction="row"
              spacing={1.5}
              sx={{ flexWrap: 'wrap', rowGap: 1, justifyContent: 'center' }}
            >
              {hasRoutines ? (
                <>
                  <KokyuButton
                    variant="contained"
                    component={NextLink}
                    href={trainingRoutes.routines}
                  >
                    Escolher treino
                  </KokyuButton>
                  <KokyuButton
                    variant="outlined"
                    startIcon={<FitnessCenterOutlinedIcon />}
                    onClick={() => startWorkout.requestStartFree()}
                  >
                    Iniciar treino livre
                  </KokyuButton>
                </>
              ) : (
                <>
                  <KokyuButton
                    variant="contained"
                    startIcon={<AddRoundedIcon />}
                    component={NextLink}
                    href={trainingRoutes.newRoutine}
                  >
                    Criar treino
                  </KokyuButton>
                  <KokyuButton
                    variant="outlined"
                    startIcon={<FitnessCenterOutlinedIcon />}
                    onClick={() => startWorkout.requestStartFree()}
                  >
                    Iniciar treino livre
                  </KokyuButton>
                </>
              )}
            </Stack>
          }
        />
      )}

      {nextEntry ? (
        <Box
          sx={(theme) => ({
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1,
            paddingY: 1,
            paddingX: 1.5,
            borderRadius: 1,
            backgroundColor: themePalette(theme).kokyu.background.subtle,
            border: `1px solid ${themePalette(theme).kokyu.border.subtle}`,
            color: themePalette(theme).kokyu.text.secondary,
            alignSelf: 'flex-start',
          })}
        >
          <CalendarMonthOutlinedIcon sx={{ fontSize: 18 }} />
          <Typography variant="body2">
            Próximo treino: <strong>{nextEntry.label}</strong> em{' '}
            {new Date(nextEntry.date).toLocaleDateString('pt-BR', {
              weekday: 'long',
              day: '2-digit',
              month: '2-digit',
            })}
            {nextEntry.time ? ` às ${nextEntry.time}` : ''}
          </Typography>
        </Box>
      ) : null}

      <ActiveSessionConflictDialog
        open={Boolean(startWorkout.pendingConflict)}
        activeSessionName={startWorkout.activeSessionName}
        onContinue={startWorkout.resolveContinue}
        onDiscardAndStartNew={startWorkout.resolveDiscardAndStartNew}
        onCancel={startWorkout.cancelConflict}
      />
      <TrainingPreferencesDrawer open={preferencesOpen} onClose={() => setPreferencesOpen(false)} />
    </Stack>
  );
}
