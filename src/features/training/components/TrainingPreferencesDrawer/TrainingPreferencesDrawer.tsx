'use client';

import { useState } from 'react';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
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
import type {
  E1RMFormula,
  TrainingLevel,
  TrainingObjective,
  TrainingPreferences,
  WeightUnit,
} from '../../types';

export interface TrainingPreferencesDrawerProps {
  open: boolean;
  onClose: () => void;
}

const LEVEL_LABELS: Record<TrainingLevel, string> = {
  beginner: 'Iniciante',
  intermediate: 'Intermediário',
  advanced: 'Avançado',
};

const OBJECTIVE_LABELS: Record<TrainingObjective, string> = {
  strength: 'Força',
  hypertrophy: 'Hipertrofia',
  conditioning: 'Condicionamento',
  muscularEndurance: 'Resistência muscular',
  general: 'Geral',
  custom: 'Personalizado',
};

const E1RM_LABELS: Record<E1RMFormula, string> = {
  epley: 'Epley (ideal para até 10 repetições)',
  brzycki: 'Brzycki (ideal para cargas pesadas)',
};

export function TrainingPreferencesDrawer({ open, onClose }: TrainingPreferencesDrawerProps) {
  const { preferences, updatePreferences } = useTrainingPreferences();
  const { locations } = useTrainingLocations();

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<TrainingPreferences | null>(null);

  // Reseta para modo leitura ao fechar
  const handleClose = () => {
    setIsEditing(false);
    setDraft(null);
    onClose();
  };

  const handleStartEdit = () => {
    if (preferences) {
      setDraft({ ...preferences });
    }
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setDraft(null);
  };

  const handleSave = () => {
    if (draft) {
      updatePreferences(draft);
    }
    setIsEditing(false);
    setDraft(null);
  };

  const activeLocation = locations.find((loc) => loc.id === preferences?.defaultLocationId);
  const activeDraft = draft ?? preferences;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={handleClose}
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
            {isEditing ? 'Editar preferências' : 'Preferências de treino'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {isEditing
              ? 'Ajuste os parâmetros abaixo e salve ao concluir'
              : 'Configurações ativas do seu perfil e rotina'}
          </Typography>
        </Stack>
        <IconButton
          onClick={handleClose}
          aria-label="Fechar preferências"
          size="small"
          sx={{ mt: -0.5, mr: -0.5 }}
        >
          <CloseOutlinedIcon fontSize="small" />
        </IconButton>
      </Stack>

      {/* Conteúdo rolável */}
      <Box sx={{ flex: 1, overflowY: 'auto', p: { xs: 2.5, sm: 3 } }}>
        {!preferences || !activeDraft ? (
          <Skeleton variant="rounded" height={360} />
        ) : !isEditing ? (
          /* ============================================================ */
          /* MODO VISUALIZAÇÃO / LEITURA (Autoexplicativo e Limpo)        */
          /* ============================================================ */
          <Stack spacing={3.5}>
            {/* Bloco Perfil */}
            <Stack spacing={1.5}>
              <Typography variant="labelLarge" color="text.primary">
                Perfil
              </Typography>
              <Stack
                spacing={2}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: 'action.hover',
                  border: 1,
                  borderColor: 'divider',
                }}
              >
                <Stack
                  direction="row"
                  sx={{ justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Nível de treino
                  </Typography>
                  <Chip
                    label={LEVEL_LABELS[preferences.level ?? 'intermediate']}
                    size="small"
                    variant="outlined"
                    color="primary"
                  />
                </Stack>
                <Stack
                  direction="row"
                  sx={{ justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Objetivo principal
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {OBJECTIVE_LABELS[preferences.primaryObjective ?? 'hypertrophy']}
                  </Typography>
                </Stack>
                <Stack
                  direction="row"
                  sx={{ justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Meta de frequência
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {preferences.sessionsPerWeek ?? 4} treinos por semana
                  </Typography>
                </Stack>
              </Stack>
            </Stack>

            <KokyuDivider />

            {/* Bloco Execução */}
            <Stack spacing={1.5}>
              <Typography variant="labelLarge" color="text.primary">
                Execução
              </Typography>
              <Stack
                spacing={2}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: 'action.hover',
                  border: 1,
                  borderColor: 'divider',
                }}
              >
                <Stack
                  direction="row"
                  sx={{ justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Unidade de medida
                  </Typography>
                  <Chip label={preferences.weightUnit} size="small" variant="filled" />
                </Stack>
                <Stack
                  direction="row"
                  sx={{ justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Descanso padrão sugerido
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {preferences.defaultRestSeconds} segundos
                  </Typography>
                </Stack>
                <Stack
                  direction="row"
                  sx={{ justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Registro de RPE / RIR
                  </Typography>
                  <Chip
                    label={preferences.showRpeRir ? 'Ativo' : 'Desativado'}
                    size="small"
                    color={preferences.showRpeRir ? 'success' : 'default'}
                    variant={preferences.showRpeRir ? 'filled' : 'outlined'}
                  />
                </Stack>
                <Stack
                  direction="row"
                  sx={{ justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Histórico da última sessão
                  </Typography>
                  <Chip
                    label={preferences.showPreviousValues ? 'Ativo' : 'Desativado'}
                    size="small"
                    color={preferences.showPreviousValues ? 'success' : 'default'}
                    variant={preferences.showPreviousValues ? 'filled' : 'outlined'}
                  />
                </Stack>
                <Stack
                  direction="row"
                  sx={{ justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Cronômetro automático
                  </Typography>
                  <Chip
                    label={preferences.autoStartRestTimer ? 'Ativo' : 'Desativado'}
                    size="small"
                    color={preferences.autoStartRestTimer ? 'success' : 'default'}
                    variant={preferences.autoStartRestTimer ? 'filled' : 'outlined'}
                  />
                </Stack>
              </Stack>
            </Stack>

            <KokyuDivider />

            {/* Bloco Equipamento */}
            <Stack spacing={1.5}>
              <Typography variant="labelLarge" color="text.primary">
                Equipamento
              </Typography>
              <Stack
                spacing={2}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: 'action.hover',
                  border: 1,
                  borderColor: 'divider',
                }}
              >
                <Stack
                  direction="row"
                  sx={{ justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Peso base da barra
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {preferences.defaultBarWeightKg} kg
                  </Typography>
                </Stack>
                <Stack
                  direction="row"
                  sx={{ justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Local de treino padrão
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {activeLocation ? activeLocation.name : 'Nenhum definido'}
                  </Typography>
                </Stack>
                <Stack spacing={1}>
                  <Typography variant="body2" color="text.secondary">
                    Anilhas disponíveis (por lado):
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {preferences.availablePlatesKg.map((plate) => (
                      <Chip
                        key={plate}
                        label={`${plate} kg`}
                        size="small"
                        variant="outlined"
                        sx={{ fontSize: '0.75rem' }}
                      />
                    ))}
                  </Box>
                </Stack>
              </Stack>
            </Stack>

            <KokyuDivider />

            {/* Bloco Cálculos */}
            <Stack spacing={1.5}>
              <Typography variant="labelLarge" color="text.primary">
                Cálculos
              </Typography>
              <Stack
                spacing={1}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: 'action.hover',
                  border: 1,
                  borderColor: 'divider',
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Fórmula de 1RM estimado
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {E1RM_LABELS[preferences.e1rmFormula]}
                </Typography>
              </Stack>
            </Stack>
          </Stack>
        ) : (
          /* ============================================================ */
          /* MODO EDIÇÃO (Campos com espaçamento e helper texts)          */
          /* ============================================================ */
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
                  value={activeDraft.level ?? ''}
                  onChange={(event) =>
                    setDraft({ ...activeDraft, level: event.target.value as TrainingLevel })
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
                  value={activeDraft.primaryObjective ?? ''}
                  onChange={(event) =>
                    setDraft({
                      ...activeDraft,
                      primaryObjective: event.target.value as TrainingObjective,
                    })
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
                value={activeDraft.sessionsPerWeek ?? ''}
                helperText="Sua meta semanal usada no painel de consistência e frequência."
                onChange={(event) =>
                  setDraft({ ...activeDraft, sessionsPerWeek: Number(event.target.value) })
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
                  value={activeDraft.weightUnit}
                  onChange={(event) =>
                    setDraft({ ...activeDraft, weightUnit: event.target.value as WeightUnit })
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
                value={activeDraft.defaultRestSeconds}
                helperText="Duração sugerida do cronômetro após marcar uma série concluída."
                onChange={(event) =>
                  setDraft({ ...activeDraft, defaultRestSeconds: Number(event.target.value) })
                }
              />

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
                    checked={activeDraft.showRpeRir}
                    onChange={(event) =>
                      setDraft({ ...activeDraft, showRpeRir: event.target.checked })
                    }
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
                    checked={activeDraft.showPreviousValues}
                    onChange={(event) =>
                      setDraft({ ...activeDraft, showPreviousValues: event.target.checked })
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
                    checked={activeDraft.autoStartRestTimer}
                    onChange={(event) =>
                      setDraft({ ...activeDraft, autoStartRestTimer: event.target.checked })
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
                value={activeDraft.defaultBarWeightKg}
                helperText="Peso base descontado na calculadora de anilhas (barra olímpica padrão: 20 kg)."
                onChange={(event) =>
                  setDraft({ ...activeDraft, defaultBarWeightKg: Number(event.target.value) })
                }
              />

              <KokyuTextField
                label="Anilhas disponíveis (kg, separadas por vírgula)"
                size="small"
                defaultValue={activeDraft.availablePlatesKg.join(', ')}
                helperText="Pares de anilhas disponíveis na academia para cálculo exato por lado da barra."
                onBlur={(event) =>
                  setDraft({
                    ...activeDraft,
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
                  value={activeDraft.defaultLocationId ?? ''}
                  onChange={(event) =>
                    setDraft({ ...activeDraft, defaultLocationId: event.target.value || undefined })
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
                  value={activeDraft.e1rmFormula}
                  onChange={(event) =>
                    setDraft({ ...activeDraft, e1rmFormula: event.target.value as E1RMFormula })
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

      {/* Rodapé Dinâmico: Modo Leitura vs Modo Edição */}
      <Stack
        direction="row"
        sx={{
          p: 2,
          px: 3,
          alignItems: 'center',
          justifyContent: isEditing ? 'flex-end' : 'space-between',
          gap: 1.5,
          borderTop: 1,
          borderColor: 'divider',
          bgcolor: 'background.paper',
        }}
      >
        {!isEditing ? (
          <>
            <KokyuButton variant="outlined" size="small" onClick={handleClose}>
              Fechar
            </KokyuButton>
            <KokyuButton
              variant="contained"
              size="small"
              startIcon={<EditOutlinedIcon />}
              onClick={handleStartEdit}
            >
              Editar preferências
            </KokyuButton>
          </>
        ) : (
          <>
            <KokyuButton variant="outlined" size="small" onClick={handleCancelEdit}>
              Cancelar
            </KokyuButton>
            <KokyuButton variant="contained" size="small" onClick={handleSave}>
              Salvar alterações
            </KokyuButton>
          </>
        )}
      </Stack>
    </Drawer>
  );
}

export const TrainingPreferencesDialog = TrainingPreferencesDrawer;
export type TrainingPreferencesDialogProps = TrainingPreferencesDrawerProps;
