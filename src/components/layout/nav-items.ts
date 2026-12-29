import {
  ConnectionsIcon,
  FriendsIcon,
  HomeIcon,
  PlayIcon,
  SettingsIcon,
  type IconComponent,
} from "@/components/ui/icons";

export type NavItem = {
  label: string;
  icon: IconComponent;
  /** Omitted while the page doesn't exist yet; the item then renders as an inert placeholder. */
  href?: string;
};

/** Shared by the sidebar and the mobile tab bar. */
export const NAV_ITEMS: NavItem[] = [
  { label: "Home", icon: HomeIcon, href: "/dashboard" },
  { label: "Play", icon: PlayIcon },
  { label: "Friends", icon: FriendsIcon },
  { label: "Connections", icon: ConnectionsIcon },
  { label: "Settings", icon: SettingsIcon },
];
