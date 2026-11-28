import { describe, expect, it } from 'vitest';
import { searchPickupPoints, validatePickupPoint } from '../src/services/registry';
import type { PickupPoint } from '../src/types/pickupPoint';

const points: PickupPoint[] = [
  { code: 'CHBK100', city: 'Чебоксары', address: 'ул. Тверская, 1', availableForPickup: true },
  { code: 'NVCH200', city: 'Новочебоксарск', address: 'Невский проспект, 10', availableForPickup: true },
  { code: 'CHBK300', city: 'Чебоксары', address: 'ул. Ленина, 5', availableForPickup: false },
];

describe('pickup point registry', () => {
  it('searches by city, partial address and code, ignoring case and extra spaces', () => {
    expect(searchPickupPoints(points, '  ЧЕБОКСАРЫ  ').map((point) => point.code)).toEqual(['CHBK100']);
    expect(searchPickupPoints(points, 'тверск').map((point) => point.code)).toEqual(['CHBK100']);
    expect(searchPickupPoints(points, ' nvch200 ').map((point) => point.code)).toEqual(['NVCH200']);
  });

  it('does not show pickup points unavailable for pickup', () => {
    expect(searchPickupPoints(points, '').map((point) => point.code)).toEqual(['CHBK100', 'NVCH200']);
  });

  it('rejects unknown codes', () => {
    expect(() => validatePickupPoint(points, 'UNKNOWN')).toThrow('Пункт не найден');
  });

  it('rejects known but unavailable points on confirmation', () => {
    expect(() => validatePickupPoint(points, 'CHBK300')).toThrow('недоступен');
  });
});
