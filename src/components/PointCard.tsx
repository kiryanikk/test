import type { PickupPoint } from '../types/pickupPoint';

interface Props {
  point: PickupPoint;
  selected: boolean;
  onSelect: () => void;
}

export function PointCard({ point, selected, onSelect }: Props) {
  return (
    <button
      className={`point-card ${selected ? 'point-card-selected' : ''}`}
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
    >
      <span className="point-city">{point.city}</span>
      <span className="point-address">{point.address}</span>
      <span className="point-code">Код ПВЗ: {point.code}</span>
    </button>
  );
}
