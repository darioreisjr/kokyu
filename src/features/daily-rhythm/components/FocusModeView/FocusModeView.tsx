'use client';

import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import PauseOutlinedIcon from '@mui/icons-material/PauseOutlined';
import PlayArrowOutlinedIcon from '@mui/icons-material/PlayArrowOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import React, { useState } from 'react';
import { KokyuBreathTimer } from '@/design-system/components';
import { themePalette } from '@/design-system/theme/useThemePalette';
import { useFocusSession } from '../../hooks/useFocusSession';

export function FocusModeView() {
  const {
    activeSession,
    elapsedSeconds,
    remainingSeconds,
    startSession,
    pauseSession,
    resumeSession,
    extendSession,
    recordInterruption,
    completeSession,
    cancelSession,
  } = useFocusSession();

  // Launcher state when no active session
  const [taskTitle, setTaskTitle] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(25);

  // Distraction dialog state
  const [distractionOpen, setDistractionOpen] = useState(false);
  const [distractionNote, setDistractionNote] = useState('');

  // Complete dialog state
  const [completeOpen, setCompleteOpen] = useState(false);
  const [sessionNote, setSessionNote] = useState('');

  const formatTimer = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    startSession({
      sourceType: 'focus',
      sourceId: `focus-${Date.now()}`,
      title: taskTitle.trim(),
      plannedDuration: durationMinutes,
      mode: 'countdown',
    });
    setTaskTitle('');
  };

  return (
    <Box
      sx={{ width: '100%', maxWidth: 640, mx: 'auto', textAlign: 'center', py: { xs: 2, md: 4 } }}
    >
      {!activeSession ? (
        <Box
          sx={(theme) => ({
            p: { xs: 6, sm: 8 },
            borderRadius: 4,
            textAlign: 'start',
            backgroundColor: themePalette(theme).kokyu.surface.primary,
            border: `1px solid ${themePalette(theme).kokyu.border.default}`,
          })}
        >
          <Typography variant="h3" component="h2" sx={{ mb: 1 }}>
            Modo de foco
          </Typography>
          <Typography
            variant="body2"
            sx={(theme) => ({ color: themePalette(theme).kokyu.text.secondary, mb: 6 })}
          >
            Escolha uma atividade e mergulhe em um bloco de concentração sem distrações.
          </Typography>

          <Box component="form" onSubmit={handleStart}>
            <Stack spacing={3}>
              <TextField
                label="No que você vai focar agora?"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                fullWidth
                required
                size="medium"
              />

              <ToggleButtonGroup
                exclusive
                value={durationMinutes}
                onChange={(_, value: number | null) => {
                  if (value) setDurationMinutes(value);
                }}
                aria-label="Duração do bloco"
                sx={{ alignSelf: 'flex-start' }}
              >
                {[15, 25, 45, 60].map((mins) => (
                  <ToggleButton
                    key={mins}
                    value={mins}
                    sx={{
                      fontFamily: 'var(--font-kokyu-mono)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {mins} min
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>

              <Button
                type="submit"
                variant="contained"
                color="primary"
                size="large"
                disabled={!taskTitle.trim()}
              >
                Começar sessão de foco
              </Button>
            </Stack>
          </Box>
        </Box>
      ) : (
        <Box
          sx={(theme) => ({
            p: { xs: 6, md: 10 },
            borderRadius: 4,
            backgroundColor: themePalette(theme).kokyu.surface.primary,
            border: `1px solid ${themePalette(theme).kokyu.border.default}`,
          })}
        >
          <Typography
            variant="body2"
            sx={(theme) => ({
              color:
                activeSession.status === 'paused'
                  ? themePalette(theme).kokyu.feedback.warning
                  : themePalette(theme).kokyu.text.secondary,
              mb: 1,
            })}
          >
            {activeSession.status === 'paused' ? 'Pausado' : 'Foco ativo'}
          </Typography>

          <Typography variant="h3" component="h2" sx={{ mb: 8 }}>
            {activeSession.title}
          </Typography>

          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 8 }}>
            <KokyuBreathTimer
              time={
                activeSession.mode === 'countdown'
                  ? formatTimer(remainingSeconds)
                  : formatTimer(elapsedSeconds)
              }
              progress={
                activeSession.mode === 'countdown' && activeSession.plannedDuration > 0
                  ? elapsedSeconds / (activeSession.plannedDuration * 60)
                  : undefined
              }
              running={activeSession.status === 'active'}
              caption={
                activeSession.mode === 'countdown'
                  ? `de ${activeSession.plannedDuration} min`
                  : 'em andamento'
              }
              ariaLabel={activeSession.mode === 'countdown' ? 'Tempo restante' : 'Tempo decorrido'}
            />
          </Box>

          {/* Primary Controls */}
          <Stack
            direction="row"
            spacing={2}
            sx={{
              justifyContent: 'center',
              mb: 3,
            }}
          >
            {activeSession.status === 'active' ? (
              <Button
                variant="contained"
                color="primary"
                size="large"
                startIcon={<PauseOutlinedIcon />}
                onClick={pauseSession}
                sx={{ textTransform: 'none', px: 3 }}
              >
                Pausar
              </Button>
            ) : (
              <Button
                variant="contained"
                color="primary"
                size="large"
                startIcon={<PlayArrowOutlinedIcon />}
                onClick={resumeSession}
                sx={{ textTransform: 'none', px: 3 }}
              >
                Continuar
              </Button>
            )}

            <Button
              variant="outlined"
              size="large"
              startIcon={<CheckCircleOutlinedIcon />}
              onClick={() => setCompleteOpen(true)}
              sx={{ textTransform: 'none', px: 3 }}
            >
              Concluir
            </Button>
          </Stack>

          {/* Extension and Distraction Shortcuts */}
          <Stack
            direction="row"
            spacing={1}
            sx={{
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: 1,
            }}
          >
            <Button
              size="small"
              variant="outlined"
              onClick={() => extendSession(5)}
              sx={{ textTransform: 'none' }}
            >
              +5 min
            </Button>
            <Button
              size="small"
              variant="outlined"
              onClick={() => extendSession(10)}
              sx={{ textTransform: 'none' }}
            >
              +10 min
            </Button>
            <Button
              size="small"
              variant="outlined"
              onClick={() => extendSession(15)}
              sx={{ textTransform: 'none' }}
            >
              +15 min
            </Button>
            <Button
              size="small"
              variant="text"
              color="inherit"
              onClick={() => setDistractionOpen(true)}
              sx={{ textTransform: 'none' }}
            >
              Fui interrompido
            </Button>
            <Button
              size="small"
              variant="text"
              color="error"
              onClick={cancelSession}
              sx={{ textTransform: 'none' }}
            >
              Encerrar
            </Button>
          </Stack>
        </Box>
      )}

      {/* Distraction Dialog */}
      <Dialog
        open={distractionOpen}
        onClose={() => setDistractionOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 500 }}>Anotar interrupção</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            label="O que causou a interrupção?"
            value={distractionNote}
            onChange={(e) => setDistractionNote(e.target.value)}
            fullWidth
            size="small"
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDistractionOpen(false)}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={() => {
              recordInterruption(distractionNote);
              setDistractionNote('');
              setDistractionOpen(false);
            }}
          >
            Registrar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Complete Dialog */}
      <Dialog open={completeOpen} onClose={() => setCompleteOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 500 }}>Concluir sessão de foco</DialogTitle>
        <DialogContent>
          <Typography variant="caption" sx={{ mb: 2, display: 'block' }}>
            Bloco de foco concluído. Quer salvar alguma reflexão ou nota sobre esta sessão?
          </Typography>
          <TextField
            label="Nota da sessão (opcional)"
            value={sessionNote}
            onChange={(e) => setSessionNote(e.target.value)}
            fullWidth
            size="small"
            multiline
            rows={2}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setCompleteOpen(false)}>Cancelar</Button>
          <Button
            variant="contained"
            color="success"
            onClick={() => {
              completeSession(sessionNote);
              setSessionNote('');
              setCompleteOpen(false);
            }}
          >
            Salvar e concluir
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
