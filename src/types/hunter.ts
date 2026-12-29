/** Who the player is. Level and rank are calculated separately, in lib/system. */
export type HunterProfile = { name: string; avatar: string };

export const NAME_MIN = 2;
export const NAME_MAX = 16;

export function isValidName(name: string) {
  return name.trim().length >= NAME_MIN;
}
