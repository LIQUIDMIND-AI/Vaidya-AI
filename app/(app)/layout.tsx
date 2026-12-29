import { AppShell } from "@/components/shell/app-shell";

// FR-02: every workspace and shared page renders inside the app shell.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
