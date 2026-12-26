import { Building2, GraduationCap, Landmark, Scale, Shield, Siren, TrainFront, Wallet, type LucideIcon } from "lucide-react";

const icons: Record<string, LucideIcon> = {
  SSC: Landmark,
  Railways: TrainFront,
  Banking: Wallet,
  UPSC: Scale,
  Teaching: GraduationCap,
  Defence: Shield,
  "State Govt": Building2,
  Police: Siren,
};

export function CategoryIcon({ name, className }: { name: string; className: string }) {
  const Icon = icons[name];
  return <Icon aria-hidden className={className} strokeWidth={1.75} />;
}
