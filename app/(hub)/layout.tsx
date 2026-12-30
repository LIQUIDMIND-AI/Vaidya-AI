import { SimFrame } from "@/components/sim/frame";

// One source (Ask Vaidya, Knowledge hub, Connected sources) and the Game layer (league, progress)
// share the simulation frame, so the whole app has one look.
export default function HubLayout({ children }: { children: React.ReactNode }) {
  return <SimFrame contained>{children}</SimFrame>;
}
