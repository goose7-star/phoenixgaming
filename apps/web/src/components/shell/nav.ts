import { CalendarDays, Compass, Globe, House, IdCard, MessagesSquare, Palette, Settings, Swords, Users, type LucideIcon } from 'lucide-react';

export interface NavDef {
  id: string;
  labelKey: string;
  icon: LucideIcon;
  /** Present only for destinations that exist. Unbuilt destinations have no `to`. */
  to?: string;
  /** Needs a signed-in user. */
  auth?: boolean;
}
export interface NavGroup {
  id: string;
  labelKey: string;
  items: NavDef[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'play',
    labelKey: 'nav.groupPlay',
    items: [
      { id: 'home', labelKey: 'nav.home', icon: House, to: '/' },
      { id: 'discover', labelKey: 'nav.discover', icon: Compass },
      { id: 'squads', labelKey: 'nav.squads', icon: Swords },
      { id: 'events', labelKey: 'nav.events', icon: CalendarDays },
    ],
  },
  {
    id: 'social',
    labelKey: 'nav.groupSocial',
    items: [
      { id: 'communities', labelKey: 'nav.communities', icon: Globe },
      { id: 'discussions', labelKey: 'nav.discussions', icon: Users },
      { id: 'messages', labelKey: 'nav.messages', icon: MessagesSquare },
    ],
  },
  {
    id: 'me',
    labelKey: 'nav.groupMe',
    items: [
      { id: 'profile', labelKey: 'nav.profile', icon: IdCard, to: '/u/:me', auth: true },
      { id: 'atelier', labelKey: 'nav.atelier', icon: Palette },
      { id: 'settings', labelKey: 'nav.settings', icon: Settings, to: '/settings', auth: true },
    ],
  },
];
