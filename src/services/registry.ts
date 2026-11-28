import type { PickupPoint, PickupPointRegistry } from '../types/pickupPoint';

const REGISTRY_URL = `${import.meta.env.BASE_URL}data/pickup-points.json`;

export async function loadRegistry(fetcher: typeof fetch = fetch): Promise<PickupPointRegistry> {
  const response = await fetcher(REGISTRY_URL, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Не удалось загрузить реестр (HTTP ${response.status})`);
  const data = (await response.json()) as PickupPointRegistry;
  if (!data || !Array.isArray(data.points) || typeof data.checkedAt !== 'string') {
    throw new Error('Файл реестра имеет неверный формат');
  }
  return data;
}

export function normalize(value: string): string {
  return value.toLocaleLowerCase('ru-RU').replace(/ё/g, 'е').trim().replace(/\s+/g, ' ');
}

export function searchPickupPoints(points: PickupPoint[], query: string): PickupPoint[] {
  const needle = normalize(query);
  return points.filter((point) => {
    if (!point.availableForPickup) return false;
    if (!needle) return true;
    return [point.city, point.address, point.code].some((field) => normalize(field).includes(needle));
  });
}

export function validatePickupPoint(points: PickupPoint[], code: string): PickupPoint {
  const point = points.find((item) => item.code === code);
  if (!point) throw new Error('Пункт не найден в загруженном реестре');
  if (!point.availableForPickup) throw new Error('Этот пункт временно недоступен для выдачи');
  return point;
}
