import {
  BookOpen, Briefcase, Building2, GraduationCap, Landmark, Scale, Shield, Siren, Stethoscope, TrainFront, Wallet, Wrench,
  type LucideIcon,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  landmark: Landmark,
  train: TrainFront,
  wallet: Wallet,
  scale: Scale,
  graduation: GraduationCap,
  shield: Shield,
  building: Building2,
  siren: Siren,
  briefcase: Briefcase,
  health: Stethoscope,
  tools: Wrench,
  book: BookOpen,
};

export function CategoryIcon({ icon, className }: { icon: string; className: string }) {
  const Icon = icons[icon] ?? BookOpen;
  return <Icon aria-hidden className={className} strokeWidth={1.75} />;
}

/** The icons an admin can choose for a category. */
export const iconNames: Record<string, string> = {
  landmark: "Government building",
  train: "Train",
  wallet: "Wallet",
  scale: "Balance scale",
  graduation: "Graduation cap",
  shield: "Shield",
  building: "Office building",
  siren: "Police siren",
  briefcase: "Briefcase",
  health: "Stethoscope",
  tools: "Tools",
  book: "Book",
};
