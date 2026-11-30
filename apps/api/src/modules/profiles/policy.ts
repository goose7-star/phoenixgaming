import { ROLE_RANK, type ProfileVisibility } from '@phoenix/shared';
import type { SessionUser } from '../../http/context';

export const isStaff = (viewer: SessionUser | null) => viewer !== null && ROLE_RANK[viewer.role] >= ROLE_RANK.moderator;

/** Who may see a full profile. Moderators+ can always view (moderation needs). */
export function canViewProfile(viewer: SessionUser | null, target: { userId: string; visibility: ProfileVisibility }) {
  if (viewer && (viewer.id === target.userId || ROLE_RANK[viewer.role] >= ROLE_RANK.moderator)) return true;
  if (target.visibility === 'public') return true;
  if (target.visibility === 'members') return viewer !== null;
  return false;
}
