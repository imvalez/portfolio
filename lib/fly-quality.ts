/* Pure quality rules of the 3D ride, kept free of three.js so tests can load them. */

export type FlyQuality = "high" | "low";

/** What the browser tells about the device; `memory` (GB) and `cores` are missing in some browsers. */
export type FlyDevice = { memory?: number; cores?: number; coarse: boolean; width: number };

/**
 * Starting quality. Only clearly weak devices start low: under 4 GB, under 4 cores,
 * or a touch screen narrower than a current phone. The rest starts high and is
 * measured while running (see flyTooSlow).
 */
export function flyQuality({ memory, cores, coarse, width }: FlyDevice): FlyQuality {
  if (memory !== undefined && memory < 4) return "low";
  if (cores !== undefined && cores < 4) return "low";
  if (coarse && width < 380) return "low";
  return "high";
}

/** Runtime check on the first seconds of the ride: under about 40 frames per second the scene drops to low. */
export function flyTooSlow(frames: number, seconds: number) {
  return seconds > 0 && frames / seconds < 40;
}
