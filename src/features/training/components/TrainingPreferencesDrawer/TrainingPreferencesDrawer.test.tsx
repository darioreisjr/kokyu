import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { render, screen, waitFor } from '../../../../../test/test-utils';
import { resetTrainingDb, trainingDb } from '../../services/trainingMockDb';
import { TrainingPreferencesDrawer } from './TrainingPreferencesDrawer';

describe('TrainingPreferencesDrawer', () => {
  beforeEach(() => {
    resetTrainingDb();
  });

  it('renders the drawer header, sections, and autosave notice when open', async () => {
    render(<TrainingPreferencesDrawer open onClose={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText('Preferências de treino')).toBeInTheDocument();
    });

    expect(screen.getByText('Perfil')).toBeInTheDocument();
    expect(screen.getByText('Execução')).toBeInTheDocument();
    expect(screen.getByText('Equipamento')).toBeInTheDocument();
    expect(screen.getByText('Cálculos')).toBeInTheDocument();
    expect(screen.getByText('Alterações salvas automaticamente')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Fechar preferências' })).toBeInTheDocument();
  });

  it('calls onClose when the close icon button is clicked', async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();

    render(<TrainingPreferencesDrawer open onClose={handleClose} />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Fechar preferências' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Fechar preferências' }));
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when the bottom Fechar button is clicked', async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();

    render(<TrainingPreferencesDrawer open onClose={handleClose} />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Fechar' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('toggles a switch preference and persists to trainingDb', async () => {
    const user = userEvent.setup();
    render(<TrainingPreferencesDrawer open onClose={() => {}} />);

    await waitFor(() => {
      expect(screen.getByLabelText('Mostrar RPE/RIR')).toBeInTheDocument();
    });

    const initialValue = trainingDb.preferences.showRpeRir;
    const rpeSwitch = screen.getByLabelText('Mostrar RPE/RIR');

    await user.click(rpeSwitch);

    await waitFor(() => {
      expect(trainingDb.preferences.showRpeRir).toBe(!initialValue);
    });
  });
});
