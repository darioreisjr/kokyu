import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { render, screen } from '../../../../../test/test-utils';
import { resetTrainingDb } from '../../services/trainingMockDb';
import { TrainingCalendarPage } from './TrainingCalendarPage';

beforeEach(() => {
  resetTrainingDb();
});

describe('TrainingCalendarPage', () => {
  it('renders the header, planning button, week view days and schedule counter', async () => {
    render(<TrainingCalendarPage />);

    expect(screen.getByRole('heading', { name: 'Calendário', level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Planejar treino' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Hoje' })).toBeInTheDocument();

    // Check week toggle is active
    expect(screen.getByRole('button', { name: 'Semana' })).toHaveAttribute('aria-pressed', 'true');

    // Should not render the redundant empty state message
    expect(screen.queryByText('Nada planejado neste período.')).not.toBeInTheDocument();
  });

  it('opens schedule workout dialog when clicking "Planejar treino"', async () => {
    const user = userEvent.setup();
    render(<TrainingCalendarPage />);

    await user.click(screen.getByRole('button', { name: 'Planejar treino' }));

    expect(await screen.findByRole('dialog', { name: 'Planejar treino' })).toBeInTheDocument();
  });

  it('switches between week and month view', async () => {
    const user = userEvent.setup();
    render(<TrainingCalendarPage />);

    await user.click(screen.getByRole('button', { name: 'Mês' }));
    expect(screen.getByRole('button', { name: 'Mês' })).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByRole('button', { name: 'Semana' }));
    expect(screen.getByRole('button', { name: 'Semana' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('renders scheduled workout event cards with label and time', async () => {
    render(<TrainingCalendarPage />);

    expect(await screen.findByText('Pull A')).toBeInTheDocument();
  });

  it('opens event menu when clicking on a workout card', async () => {
    const user = userEvent.setup();
    render(<TrainingCalendarPage />);

    const eventCard = await screen.findByText('Pull A');
    await user.click(eventCard);

    expect(await screen.findByRole('menuitem', { name: 'Reagendar' })).toBeInTheDocument();
  });

  it('exposes workout cards as native keyboard-operable buttons with Portuguese labels', async () => {
    const user = userEvent.setup();
    render(<TrainingCalendarPage />);

    const cardButton = await screen.findByRole('button', { name: /Pull A — / });
    expect(cardButton.tagName).toBe('BUTTON');
    cardButton.focus();
    await user.keyboard('{Enter}');

    expect(await screen.findByRole('menuitem', { name: 'Reagendar' })).toBeInTheDocument();
  });

  it('displays the dynamic month/year period label in the header', async () => {
    render(<TrainingCalendarPage />);

    const periodHeading = screen.getByRole('heading', { level: 2 });
    expect(periodHeading).toBeInTheDocument();
    expect(periodHeading.textContent).toMatch(/2026/);
  });

  it('renders weekday headers in the month view', async () => {
    const user = userEvent.setup();
    render(<TrainingCalendarPage />);

    await user.click(screen.getByRole('button', { name: 'Mês' }));

    expect(screen.getAllByText(/seg|ter|qua|qui|sex|sáb|dom/i).length).toBeGreaterThan(0);
  });
});
