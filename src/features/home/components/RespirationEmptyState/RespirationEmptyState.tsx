import SelfImprovementOutlinedIcon from '@mui/icons-material/SelfImprovementOutlined';
import Stack from '@mui/material/Stack';
import { EmptyState, KokyuButton } from '@/design-system/components';

export interface RespirationEmptyStateProps {
  onNavigate: (href: string) => void;
  /** Whether a section is unlocked: only actions for unlocked sections are offered. */
  isAvailable?: (href: string) => boolean;
}

const ALWAYS_AVAILABLE = () => true;

/** Every first step the empty home can suggest, in order of importance. */
const FIRST_STEPS = [
  { href: '/app/missoes', label: 'Criar primeira Missão' },
  { href: '/app/habitos', label: 'Criar hábito' },
  { href: '/app/treinamento', label: 'Planejar treino' },
  { href: '/app/tempo-livre/para-depois', label: 'Guardar algo para depois' },
  { href: '/app/ritmo-diario', label: 'Explorar Kokyu' },
] as const;

/**
 * A brand-new account with nothing planned yet gets this instead of
 * seven empty domain cards (see spec's "EMPTY HOME"/"ONBOARDING
 * PROGRESSIVO") — one focused prompt, not every module's setup at once.
 * Only sections already released are offered: a button into a locked one
 * would just bounce back here.
 */
export function RespirationEmptyState({
  onNavigate,
  isAvailable = ALWAYS_AVAILABLE,
}: RespirationEmptyStateProps) {
  const steps = FIRST_STEPS.filter((step) => isAvailable(step.href));
  const coreAreasReleased = ['/app/missoes', '/app/habitos', '/app/treinamento'].every((href) =>
    isAvailable(href),
  );

  return (
    <EmptyState
      icon={SelfImprovementOutlinedIcon}
      title="Comece definindo o ritmo do seu dia."
      description={
        coreAreasReleased
          ? 'Adicione sua primeira Missão, Hábito ou Treino para ver a Respiração ganhar vida.'
          : 'Planeje o que você quer fazer para ver a Respiração ganhar vida. Novas áreas chegam em breve.'
      }
      action={
        steps.length > 0 ? (
          <Stack
            direction="row"
            spacing={1.5}
            sx={{ flexWrap: 'wrap', justifyContent: 'center', gap: 1.5 }}
          >
            {steps.map((step, index) => (
              <KokyuButton
                key={step.href}
                variant={index === 0 ? 'contained' : 'outlined'}
                onClick={() => onNavigate(step.href)}
              >
                {step.label}
              </KokyuButton>
            ))}
          </Stack>
        ) : undefined
      }
    />
  );
}
