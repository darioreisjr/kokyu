'use client';

import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import { themePalette } from '@/design-system/theme/useThemePalette';
import { cardTokens } from '@/design-system/tokens/component';

import { useTrainingAnalytics } from '../../hooks/useTrainingAnalytics';
import { useTrainingPreferences } from '../../hooks/useTrainingPreferences';
import { useWeeklyConsistency } from '../../hooks/useWeeklyConsistency';
import { formatWeight } from '../../utils/weightUnit';
import { ExerciseTrendSection } from '../ExerciseTrendSection/ExerciseTrendSection';
import { MuscleVolumeHeatmap } from '../MuscleVolumeHeatmap/MuscleVolumeHeatmap';
import { PersonalRecordTable } from '../PersonalRecordTable/PersonalRecordTable';

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <Box
      sx={(theme) => ({
        borderRadius: cardTokens.radius,
        border: `1px solid ${themePalette(theme).kokyu.border.default}`,
        backgroundColor: themePalette(theme).kokyu.surface.primary,
        padding: 4,
      })}
    >
      <Typography
        variant="labelSmall"
        sx={(theme) => ({ color: themePalette(theme).kokyu.text.secondary })}
      >
        {label}
      </Typography>
      <Typography
        component="p"
        sx={{
          mt: 2,
          fontFamily: 'var(--font-kokyu-mono)',
          fontVariantNumeric: 'tabular-nums',
          fontSize: '1.75rem',
          lineHeight: 1,
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}

export function TrainingProgressPage() {
  const { status, summary } = useTrainingAnalytics();
  const { preferences } = useTrainingPreferences();
  const { weeks } = useWeeklyConsistency(8);
  const weightUnit = preferences?.weightUnit ?? 'kg';

  return (
    <Stack spacing={4}>
      <Stack spacing={0.5}>
        <Typography variant="h2" component="h1">
          Progresso
        </Typography>
        <Typography
          variant="body1"
          sx={(theme) => ({ color: themePalette(theme).kokyu.text.secondary })}
        >
          Estou evoluindo?
        </Typography>
      </Stack>

      {status === 'loading' || !summary ? (
        <Skeleton variant="rounded" height={160} />
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(2, 1fr)',
              sm: 'repeat(3, 1fr)',
              md: 'repeat(6, 1fr)',
            },
            gap: 3,
          }}
        >
          <StatTile label="Treinos (ano)" value={String(summary.sessionsCompletedThisYear)} />
          <StatTile label="Minutos (ano)" value={String(summary.minutesTrainedThisYear)} />
          <StatTile label="Frequência" value={`${summary.weeklyFrequency}x/sem`} />
          <StatTile label="Sequência" value={`${summary.currentStreakWeeks} sem`} />
          <StatTile
            label="Volume (semana)"
            value={formatWeight(summary.totalVolumeThisWeekKg, weightUnit)}
          />
          <StatTile label="Total de treinos" value={String(summary.totalSessions)} />
        </Box>
      )}

      <Box
        sx={(theme) => ({
          borderRadius: cardTokens.radius,
          border: `1px solid ${themePalette(theme).kokyu.border.default}`,
          backgroundColor: themePalette(theme).kokyu.surface.primary,
          padding: { xs: 4, sm: 6 },
        })}
      >
        <Stack
          direction="row"
          sx={{ justifyContent: 'space-between', alignItems: 'baseline', mb: 6 }}
        >
          <Typography variant="h6" component="h2">
            Consistência semanal
          </Typography>
          <Typography
            variant="caption"
            sx={(theme) => ({ color: themePalette(theme).kokyu.text.muted })}
          >
            Treinos por semana · últimas {weeks.length} semanas
          </Typography>
        </Stack>
        {(() => {
          const max = Math.max(1, ...weeks.map((week) => week.sessionsCompleted));
          return (
            <Box
              sx={(theme) => ({
                display: 'grid',
                gridTemplateColumns: `repeat(${Math.max(weeks.length, 1)}, 1fr)`,
                gap: { xs: 2, sm: 4 },
                alignItems: 'end',
                height: 160,
                borderBottom: `1px solid ${themePalette(theme).kokyu.border.default}`,
                backgroundImage: `linear-gradient(${themePalette(theme).kokyu.border.subtle} 1px, transparent 1px)`,
                backgroundSize: '100% 40px',
              })}
            >
              {weeks.map((week, index) => {
                const isCurrent = index === weeks.length - 1;
                return (
                  <Tooltip
                    key={week.weekStart}
                    title={`${week.sessionsCompleted} treinos na semana de ${new Date(week.weekStart).toLocaleDateString('pt-BR')}`}
                  >
                    <Stack
                      spacing={1}
                      sx={{ alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}
                    >
                      <Typography
                        variant="caption"
                        sx={(theme) => ({
                          fontFamily: 'var(--font-kokyu-mono)',
                          fontVariantNumeric: 'tabular-nums',
                          color: isCurrent
                            ? themePalette(theme).kokyu.text.primary
                            : themePalette(theme).kokyu.text.muted,
                        })}
                      >
                        {week.sessionsCompleted}
                      </Typography>
                      <Box
                        sx={(theme) => ({
                          width: '100%',
                          maxWidth: 40,
                          height: `${Math.max(2, (week.sessionsCompleted / max) * 120)}px`,
                          borderRadius: '4px 4px 0 0',
                          backgroundColor: isCurrent
                            ? themePalette(theme).kokyu.action.primary
                            : themePalette(theme).kokyu.border.strong,
                        })}
                      />
                    </Stack>
                  </Tooltip>
                );
              })}
            </Box>
          );
        })()}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: `repeat(${Math.max(weeks.length, 1)}, 1fr)`,
            gap: { xs: 2, sm: 4 },
            mt: 2,
          }}
        >
          {weeks.map((week) => (
            <Typography
              key={week.weekStart}
              variant="caption"
              sx={(theme) => ({
                textAlign: 'center',
                fontFamily: 'var(--font-kokyu-mono)',
                fontVariantNumeric: 'tabular-nums',
                color: themePalette(theme).kokyu.text.muted,
              })}
            >
              {new Date(week.weekStart).toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
              })}
            </Typography>
          ))}
        </Box>
      </Box>

      <ExerciseTrendSection weightUnit={weightUnit} />
      <MuscleVolumeHeatmap />
      <PersonalRecordTable weightUnit={weightUnit} />
    </Stack>
  );
}
