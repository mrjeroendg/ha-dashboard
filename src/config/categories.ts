import type { IconName } from '../components/Icon';

/**
 * A category page (docs/design/nav-categories, option C): a page about the
 * whole house rather than one room. In the bottom bar left of Thuis, in this
 * order, together in their own outlined group.
 *
 * `id` must differ from every room's id in src/config/rooms.ts.
 */
/** Each category's page has its own content (CategoryPage.tsx), so the ids are fixed. */
export type CategoryId = 'verwarming' | 'energie' | 'cameras';

export interface Category {
  id: CategoryId;
  name: string;
  icon: IconName;
  /** Small above the name; "Categorie" without it. */
  label?: string;
}

export const CATEGORIES: Category[] = [
  { id: 'energie', name: 'Energie', icon: 'bolt' },
  { id: 'verwarming', name: 'Warmte', icon: 'flame', label: 'Viessmann' },
  // Closest to Thuis: on Thuis it's the one peeking in from the left.
  { id: 'cameras', name: "Camera's", icon: 'camera' },
];
