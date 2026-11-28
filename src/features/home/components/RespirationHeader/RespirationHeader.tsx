import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { KokyuEmber } from '@/design-system/components';
import { themePalette } from '@/design-system/theme/useThemePalette';
import type { HomeDayMoment } from '../../services/homeDayService';

export interface RespirationHeaderProps {
  dateLabel: string;
  dayMoment: HomeDayMoment;
  firstName?: string | null;
  lastName?: string | null;
  avatarUrl?: string | null;
  showGreeting?: boolean;
}

const GREETING_BY_MOMENT: Record<HomeDayMoment, string> = {
  morning: 'Boa manhã',
  afternoon: 'Boa tarde',
  evening: 'Boa noite',
  night: 'Boa noite',
};

/**
 * The day as the page's title (the date names the context), with the
 * temporal greeting as a quiet line above it and Kokyu's discreet
 * microcopy below — never an artificial motivational phrase (see spec's
 * "MICROCOPY KOKYU"). The ember marks "today" — the signature detail.
 * `lastName`/`avatarUrl` stay in the props for API compatibility; the
 * identity already lives in the shell, so the header no longer repeats it.
 */
export function RespirationHeader({
  dateLabel,
  dayMoment,
  firstName,
  showGreeting = true,
}: RespirationHeaderProps) {
  if (!showGreeting) return null;

  const greeting = GREETING_BY_MOMENT[dayMoment];
  const greetingText = firstName ? `${greeting}, ${firstName}` : greeting;

  return (
    <Stack spacing={1} sx={{ minWidth: 0 }}>
      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
        <KokyuEmber size={6} />
        <Typography
          variant="body2"
          sx={(theme) => ({ color: themePalette(theme).kokyu.text.secondary })}
        >
          {greetingText}
        </Typography>
      </Stack>
      {/* Not an `h1` — the page's real (visually-hidden) `h1` is "Respiração" itself, rendered once by `RespirationPage`; see spec's "HEADING STRUCTURE". */}
      <Typography
        variant="h2"
        component="p"
        sx={{ '&::first-letter': { textTransform: 'uppercase' } }}
      >
        {dateLabel}
      </Typography>
      <Typography variant="body2" sx={(theme) => ({ color: themePalette(theme).kokyu.text.muted })}>
        Veja onde está seu ritmo agora
      </Typography>
    </Stack>
  );
}
