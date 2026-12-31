import { uv5r8w } from "./uv5r8w";
import type { RadioProfile } from "./types";

export const radioProfiles: readonly RadioProfile[] = [uv5r8w];

export function radioById(id: string | null) {
  return radioProfiles.find((profile) => profile.id === id);
}
