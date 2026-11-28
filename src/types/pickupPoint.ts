export interface PickupPoint {
  code: string;
  city: string;
  address: string;
  availableForPickup: boolean;
  sourceUrl?: string;
}

export interface PickupPointRegistry {
  checkedAt: string;
  source: string;
  points: PickupPoint[];
}
