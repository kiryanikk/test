import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../src/App';
import type { PickupPointRegistry } from '../src/types/pickupPoint';

const { loadDataMock } = vi.hoisted(() => ({
  loadDataMock: vi.fn(),
}));

vi.mock('../src/services/registry', async () => {
  const real = await vi.importActual<typeof import('../src/services/registry')>('../src/services/registry');
  return {
    ...real,
    loadRegistry: loadDataMock,
  };
});

const data: PickupPointRegistry = {
  checkedAt: '2026-11-28',
  source: 'Тест',
  points: [
    { code: 'CHBK001', city: 'Чебоксары', address: 'ул. Тестовая, 1', availableForPickup: true },
    { code: 'NVCH002', city: 'Новочебоксарск', address: 'ул. Примерная, 2', availableForPickup: true },
    { code: 'CHBK003', city: 'Чебоксары', address: 'ул. Закрытая, 3', availableForPickup: false },
  ],
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

beforeEach(() => {
  loadDataMock.mockResolvedValue(data);
});

describe('страница выбора ПВЗ', () => {
  it('показывает точки, дату и не показывает недоступную запись', async () => {
    render(<App />);

    expect(await screen.findByText('ул. Тестовая, 1')).toBeInTheDocument();
    expect(screen.getByText('ул. Примерная, 2')).toBeInTheDocument();
    expect(screen.queryByText('ул. Закрытая, 3')).not.toBeInTheDocument();
    expect(screen.getByText('Дата проверки данных: 28.11.2026')).toBeInTheDocument();
  });

  it('сбрасывает выбор, когда меняется поиск', async () => {
    render(<App />);
    const point = await screen.findByRole('button', { name: /CHBK001/ });
    fireEvent.click(point);

    const confirmButton = screen.getByRole('button', { name: 'Подтвердить выбор' });
    expect(confirmButton).toBeEnabled();

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'неизвестный адрес' } });
    expect(await screen.findByText('Пункты выдачи не найдены')).toBeInTheDocument();
    expect(confirmButton).toBeDisabled();
  });

  it('после подтверждения показывает код и адрес из реестра', async () => {
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: /CHBK001/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Подтвердить выбор' }));

    expect(await screen.findByText('Выбор подтверждён')).toBeInTheDocument();
    expect(screen.getByText('Код: CHBK001')).toBeInTheDocument();
    expect(screen.getByText('Адрес: Чебоксары, ул. Тестовая, 1')).toBeInTheDocument();
  });

  it('показывает ошибку загрузки и даёт повторить загрузку', async () => {
    loadDataMock.mockRejectedValueOnce(new Error('Ошибка сети')).mockResolvedValueOnce(data);
    render(<App />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Не удалось загрузить список пунктов.');
    fireEvent.click(screen.getByRole('button', { name: 'Повторить загрузку' }));
    expect(await screen.findByText('ул. Тестовая, 1')).toBeInTheDocument();
    await waitFor(() => expect(loadDataMock).toHaveBeenCalledTimes(2));
  });
});
