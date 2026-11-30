import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { render, screen, waitFor } from '../../../../../test/test-utils';
import { resetTrainingDb, trainingDb } from '../../services/trainingMockDb';
import { TrainingPreferencesDrawer } from './TrainingPreferencesDrawer';

describe('TrainingPreferencesDrawer', () => {
  beforeEach(() => {
    resetTrainingDb();
  });

  it('renders summary in view mode by default with the "Editar preferências" button', async () => {
    render(<TrainingPreferencesDrawer open onClose={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText('Perfil')).toBeInTheDocument();
    });

    expect(screen.getByText('Preferências de treino')).toBeInTheDocument();

    // Blocos de leitura
    expect(screen.getByText('Nível de treino')).toBeInTheDocument();
    expect(screen.getByText('Execução')).toBeInTheDocument();
    expect(screen.getByText('Unidade de medida')).toBeInTheDocument();
    expect(screen.getByText('Equipamento')).toBeInTheDocument();
    expect(screen.getByText('Peso base da barra')).toBeInTheDocument();
    expect(screen.getByText('Cálculos')).toBeInTheDocument();
    expect(screen.getByText('Fórmula de 1RM estimado')).toBeInTheDocument();

    // Botão de editar
    expect(screen.getByRole('button', { name: 'Editar preferências' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Fechar' })).toBeInTheDocument();
  });

  it('switches to edit mode with inputs, helper texts, and action buttons when "Editar preferências" is clicked', async () => {
    const user = userEvent.setup();
    render(<TrainingPreferencesDrawer open onClose={() => {}} />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Editar preferências' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Editar preferências' }));

    // Título muda para edição
    expect(screen.getByText('Editar preferências')).toBeInTheDocument();
    expect(screen.getByText('Ajuste os parâmetros abaixo e salve ao concluir')).toBeInTheDocument();

    // Helper texts visíveis no modo edição
    expect(
      screen.getByText('Define o modelo inicial de prescrição e ritmo das rotinas.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Sua meta semanal usada no painel de consistência e frequência.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Permite anotar a intensidade e quantas repetições sobraram antes da falha.',
      ),
    ).toBeInTheDocument();

    // Botões de Salvar e Cancelar
    expect(screen.getByRole('button', { name: 'Salvar alterações' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument();
  });

  it('cancels changes and returns to view mode without persisting', async () => {
    const user = userEvent.setup();
    render(<TrainingPreferencesDrawer open onClose={() => {}} />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Editar preferências' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Editar preferências' }));

    const rpeSwitch = screen.getByLabelText('Mostrar RPE/RIR');
    const initialValue = trainingDb.preferences.showRpeRir;

    await user.click(rpeSwitch);
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    // Volta ao modo leitura e o banco não foi alterado
    expect(screen.getByText('Preferências de treino')).toBeInTheDocument();
    expect(trainingDb.preferences.showRpeRir).toBe(initialValue);
  });

  it('saves changes and updates the summary upon clicking "Salvar alterações"', async () => {
    const user = userEvent.setup();
    render(<TrainingPreferencesDrawer open onClose={() => {}} />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Editar preferências' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Editar preferências' }));

    const rpeSwitch = screen.getByLabelText('Mostrar RPE/RIR');
    const initialValue = trainingDb.preferences.showRpeRir;

    await user.click(rpeSwitch);
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }));

    // Volta ao modo leitura e o banco foi atualizado
    await waitFor(() => {
      expect(screen.getByText('Preferências de treino')).toBeInTheDocument();
    });

    expect(trainingDb.preferences.showRpeRir).toBe(!initialValue);
  });

  it('calls onClose when close icon button or Fechar is clicked', async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();

    render(<TrainingPreferencesDrawer open onClose={handleClose} />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Fechar preferências' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Fechar preferências' }));
    expect(handleClose).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(handleClose).toHaveBeenCalledTimes(2);
  });
});
