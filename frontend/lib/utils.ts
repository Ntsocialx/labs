import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * shadcn's canonical className combiner. Merges Tailwind classes without
 * producing duplicates (e.g. `p-2 px-4` → `p-2 px-4`, not `p-2 p-2 px-4`).
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
