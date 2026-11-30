'use client';

import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import IconButton from '@mui/material/IconButton';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';

import { KokyuButton, KokyuDivider, KokyuTextField } from '@/design-system/components';

import { useTrainingLocations } from '../../hooks/useTrainingLocations';
import { useTrainingPreferences } from '../../hooks/useTrainingPreferences';
import type { E1RMFormula, TrainingLevel, TrainingObjective, WeightUnit } from '../../types';

export interface TrainingPreferencesDrawerProps {
  open: boolean;
  onClose: () => void;
}

/** Autosaves on every change, same convention as Configurações's own `SettingsSection`. */
export function TrainingPreferencesDrawer({ open, onClose }: TrainingPreferencesDrawerProps) {
  const { preferences, updatePreferences } = useTrainingPreferences();
  const { locations } = useTrainingLocations();

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      aria-labelledby="training-preferences-title"
      slotProps={{
        paper: {
          sx: {
            width: { xs: '100%', sm: 460 },
            maxWidth: '100vw',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            bgcolor: 'background.paper',
          },
        },
      }}
    >
      {/* Cabeçalho fixo no topo */}
      <Stack
        direction="row"
        sx={{
          p: 2.5,
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Stack spacing={0.5}>
          <Typography id="training-preferences-title" variant="h6" component="h2">
            Preferências de treino
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Personalize seu perfil, parâmetros de treino e cálculos
          </Typography>
        </Stack>
        <IconButton
          onClick={onClose}
          aria-label="Fechar preferências"
          size="small"
          sx={{ mt: -0.5, mr: -0.5 }}
        >
          <CloseOutlinedIcon fontSize="small" />
        </IconButton>
      </Stack>

      {/* Conteúdo rolável */}
      <Box sx={{ flex: 1, overflowY: 'auto', p: { xs: 2.5, sm: 3 } }}>
        {!preferences ? (
          <Skeleton variant="rounded" height={360} />
        ) : (
          <Stack spacing={4}>
            {/* Seção Perfil */}
            <Stack spacing={2.5}>
              <Typography variant="labelLarge" color="text.primary">
                Perfil
              </Typography>

              <FormControl size="small" fullWidth>
                <InputLabel id="pref-level-label">Nível</InputLabel>
                <Select
                  labelId="pref-level-label"
                  label="Nível"
                  value={preferences.level ?? ''}
                  onChange={(event) =>
                    updatePreferences({ level: event.target.value as TrainingLevel })
                  }
                >
                  <MenuItem value="beginner">Iniciante</MenuItem>
                  <MenuItem value="intermediate">Intermediário</MenuItem>
                  <MenuItem value="advanced">Avançado</MenuItem>
                </Select>
                <FormHelperText>
                  Define o modelo inicial de prescrição e ritmo das rotinas.
                </FormHelperText>
              </FormControl>

              <FormControl size="small" fullWidth>
                <InputLabel id="pref-objective-label">Objetivo principal</InputLabel>
                <Select
                  labelId="pref-objective-label"
                  label="Objetivo principal"
                  value={preferences.primaryObjective ?? ''}
                  onChange={(event) =>
                    updatePreferences({ primaryObjective: event.target.value as TrainingObjective })
                  }
                >
                  <MenuItem value="strength">Força</MenuItem>
                  <MenuItem value="hypertrophy">Hipertrofia</MenuItem>
                  <MenuItem value="conditioning">Condicionamento</MenuItem>
                  <MenuItem value="muscularEndurance">Resistência muscular</MenuItem>
                  <MenuItem value="general">Geral</MenuItem>
                  <MenuItem value="custom">Personalizado</MenuItem>
                </Select>
                <FormHelperText>
                  Direciona faixas sugeridas de repetições e intensidade de carga.
                </FormHelperText>
              </FormControl>

              <KokyuTextField
                label="Treinos por semana"
                type="number"
                size="small"
                value={preferences.sessionsPerWeek ?? ''}
                helperText="Sua meta semanal usada no painel de consistência e frequência."
                onChange={(event) =>
                  updatePreferences({ sessionsPerWeek: Number(event.target.value) })
                }
              />
            </Stack>

            <KokyuDivider />

            {/* Seção Execução */}
            <Stack spacing={3}>
              <Typography variant="labelLarge" color="text.primary">
                Execução
              </Typography>

              <FormControl size="small" fullWidth>
                <InputLabel id="pref-unit-label">Unidade de peso</InputLabel>
                <Select
                  labelId="pref-unit-label"
                  label="Unidade de peso"
                  value={preferences.weightUnit}
                  onChange={(event) =>
                    updatePreferences({ weightUnit: event.target.value as WeightUnit })
                  }
                >
                  <MenuItem value="kg">kg</MenuItem>
                  <MenuItem value="lb">lb</MenuItem>
                </Select>
                <FormHelperText>
                  Unidade padrão para registrar cargas e calcular progressão.
                </FormHelperText>
              </FormControl>

              <KokyuTextField
                label="Descanso padrão (s)"
                type="number"
                size="small"
                value={preferences.defaultRestSeconds}
                helperText="Duração sugerida do cronômetro após marcar uma série concluída."
                onChange={(event) =>
                  updatePreferences({ defaultRestSeconds: Number(event.target.value) })
                }
              />

              {/* Toggles em formato de linha informativa */}
              <Stack spacing={2.5}>
                <Stack
                  direction="row"
                  sx={{
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 2,
                  }}
                >
                  <Stack spacing={0.25} sx={{ flex: 1 }}>
                    <Typography
                      variant="body2"
                      component="label"
                      htmlFor="pref-toggle-rpe"
                      sx={{ cursor: 'pointer', fontWeight: 600, color: 'text.primary' }}
                    >
                      Registrar esforço percebido (RPE / RIR)
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Permite anotar a intensidade e quantas repetições sobraram antes da falha.
                    </Typography>
                  </Stack>
                  <Switch
                    id="pref-toggle-rpe"
                    checked={preferences.showRpeRir}
                    onChange={(event) => updatePreferences({ showRpeRir: event.target.checked })}
                    slotProps={{ input: { 'aria-label': 'Mostrar RPE/RIR' } }}
                  />
                </Stack>

                <Stack
                  direction="row"
                  sx={{
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 2,
                  }}
                >
                  <Stack spacing={0.25} sx={{ flex: 1 }}>
                    <Typography
                      variant="body2"
                      component="label"
                      htmlFor="pref-toggle-prev"
                      sx={{ cursor: 'pointer', fontWeight: 600, color: 'text.primary' }}
                    >
                      Histórico da última sessão
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Exibe a carga e repetições anteriores ao preencher as séries de hoje.
                    </Typography>
                  </Stack>
                  <Switch
                    id="pref-toggle-prev"
                    checked={preferences.showPreviousValues}
                    onChange={(event) =>
                      updatePreferences({ showPreviousValues: event.target.checked })
                    }
                    slotProps={{ input: { 'aria-label': 'Mostrar valores anteriores' } }}
                  />
                </Stack>

                <Stack
                  direction="row"
                  sx={{
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 2,
                  }}
                >
                  <Stack spacing={0.25} sx={{ flex: 1 }}>
                    <Typography
                      variant="body2"
                      component="label"
                      htmlFor="pref-toggle-timer"
                      sx={{ cursor: 'pointer', fontWeight: 600, color: 'text.primary' }}
                    >
                      Cronômetro automático
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Dispara a contagem de descanso assim que você marca uma série como concluída.
                    </Typography>
                  </Stack>
                  <Switch
                    id="pref-toggle-timer"
                    checked={preferences.autoStartRestTimer}
                    onChange={(event) =>
                      updatePreferences({ autoStartRestTimer: event.target.checked })
                    }
                    slotProps={{ input: { 'aria-label': 'Iniciar descanso automaticamente' } }}
                  />
                </Stack>
              </Stack>
            </Stack>

            <KokyuDivider />

            {/* Seção Equipamento */}
            <Stack spacing={2.5}>
              <Typography variant="labelLarge" color="text.primary">
                Equipamento
              </Typography>

              <KokyuTextField
                label="Peso da barra (kg)"
                type="number"
                size="small"
                value={preferences.defaultBarWeightKg}
                helperText="Peso base descontado na calculadora de anilhas (barra olímpica padrão: 20 kg)."
                onChange={(event) =>
                  updatePreferences({ defaultBarWeightKg: Number(event.target.value) })
                }
              />

              <KokyuTextField
                label="Anilhas disponíveis (kg, separadas por vírgula)"
                size="small"
                defaultValue={preferences.availablePlatesKg.join(', ')}
                helperText="Pares de anilhas disponíveis na academia para cálculo exato por lado da barra."
                onBlur={(event) =>
                  updatePreferences({
                    availablePlatesKg: event.target.value
                      .split(',')
                      .map((value) => Number(value.trim()))
                      .filter((value) => !Number.isNaN(value) && value > 0),
                  })
                }
              />

              <FormControl size="small" fullWidth>
                <InputLabel id="pref-location-label">Local padrão</InputLabel>
                <Select
                  labelId="pref-location-label"
                  label="Local padrão"
                  value={preferences.defaultLocationId ?? ''}
                  onChange={(event) =>
                    updatePreferences({ defaultLocationId: event.target.value || undefined })
                  }
                >
                  <MenuItem value="">Nenhum</MenuItem>
                  {locations.map((location) => (
                    <MenuItem key={location.id} value={location.id}>
                      {location.name}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>
                  Filtra os exercícios disponíveis de acordo com os aparelhos do seu local
                  frequente.
                </FormHelperText>
              </FormControl>
            </Stack>

            <KokyuDivider />

            {/* Seção Cálculos */}
            <Stack spacing={2.5}>
              <Typography variant="labelLarge" color="text.primary">
                Cálculos
              </Typography>

              <FormControl size="small" fullWidth>
                <InputLabel id="pref-e1rm-label">Fórmula de 1RM estimado</InputLabel>
                <Select
                  labelId="pref-e1rm-label"
                  label="Fórmula de 1RM estimado"
                  value={preferences.e1rmFormula}
                  onChange={(event) =>
                    updatePreferences({ e1rmFormula: event.target.value as E1RMFormula })
                  }
                >
                  <MenuItem value="epley">Epley</MenuItem>
                  <MenuItem value="brzycki">Brzycki</MenuItem>
                </Select>
                <FormHelperText>
                  Epley é mais precisa para até 10 repetições; Brzycki é ideal para repetições
                  baixas.
                </FormHelperText>
              </FormControl>
            </Stack>
          </Stack>
        )}
      </Box>

      {/* Rodapé informativo discreto com botão fechar */}
      <Stack
        direction="row"
        sx={{
          p: 2,
          px: 3,
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: 1,
          borderColor: 'divider',
          bgcolor: 'background.paper',
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Alterações salvas automaticamente
        </Typography>
        <KokyuButton variant="outlined" size="small" onClick={onClose}>
          Fechar
        </KokyuButton>
      </Stack>
    </Drawer>
  );
}

export const TrainingPreferencesDialog = TrainingPreferencesDrawer;
export type TrainingPreferencesDialogProps = TrainingPreferencesDrawerProps;
