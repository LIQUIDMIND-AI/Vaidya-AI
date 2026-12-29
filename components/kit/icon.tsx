import { icons, type LucideProps } from "lucide-react";

/** Render a lucide icon by name (used where icons come from data: nav items, badges). */
export function Icon({ name, ...props }: { name: string } & LucideProps) {
  const C = icons[name as keyof typeof icons] ?? icons.Circle;
  return <C aria-hidden {...props} />;
}
