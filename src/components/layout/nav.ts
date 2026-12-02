import {
  BarChart3,
  Blocks,
  Bot,
  CalendarDays,
  LayoutDashboard,
  type LucideIcon,
  Megaphone,
  PhoneCall,
  Radio,
  Settings,
  Target,
  BookOpen,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon; hint: string };
export type NavGroup = { label: string; items: NavItem[] };

export const navGroups: NavGroup[] = [
  {
    label: "Operate",
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard, hint: "KPIs, volume, and recent calls" },
      { href: "/live", label: "Live calls", icon: Radio, hint: "Monitor and take over active calls" },
      { href: "/calls", label: "Call history", icon: PhoneCall, hint: "Recordings, transcripts, outcomes" },
      { href: "/campaigns", label: "Campaigns", icon: Megaphone, hint: "Outbound calling programs" },
    ],
  },
  {
    label: "Pipeline",
    items: [
      { href: "/leads", label: "Leads", icon: Target, hint: "Leads qualified by your agents" },
      { href: "/appointments", label: "Appointments", icon: CalendarDays, hint: "Bookings made on calls" },
      { href: "/analytics", label: "Analytics", icon: BarChart3, hint: "Sentiment, intents, and peak hours" },
    ],
  },
  {
    label: "Build",
    items: [
      { href: "/agents", label: "Agents", icon: Bot, hint: "Configure voice, prompts, and tools" },
      { href: "/knowledge", label: "Knowledge base", icon: BookOpen, hint: "Documents and sites agents answer from" },
      { href: "/integrations", label: "Integrations", icon: Blocks, hint: "Telephony, CRM, and calendars" },
      { href: "/settings", label: "Settings", icon: Settings, hint: "Workspace, numbers, team, API keys" },
    ],
  },
];

export const navItems = navGroups.flatMap((group) => group.items);

export function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
