"use client";

// STOCK-01, STOCK-02, STOCK-03, STOCK-05: Stock Keeper, the stores and supply chain workspace.
// STOCK-04 (procurement and imports) is shared with the pharmacy at /pharmacy/procurement.

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Boxes, GitMerge, LockKeyhole, Trophy } from "lucide-react";
import { TaskInbox, WorkspaceHeader } from "@/components/game/home";
import { ImplantVault, isUnreconciled, useLiveImplants } from "@/components/stores/implant-vault";
import { ItemMaster, type MergeDecisions } from "@/components/stores/item-master";
import { Scoring } from "@/components/stores/scoring";
import { ShelfMap, type ShelfActed } from "@/components/stores/shelf-map";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@/lib/adapters/hooks";
import { storesApi } from "@/lib/adapters/stores";
import { useShared } from "@/lib/store/demo";

const TABS = ["shelf", "vault", "master", "score"] as const;
type Tab = (typeof TABS)[number];

export default function StoresPage() {
  const [tab, setTab] = useState<Tab>("shelf");
  const shelf = useQuery("stores:shelf", () => storesApi.shelf());
  const groups = useQuery("stores:duplicates", () => storesApi.duplicates());
  const implants = useLiveImplants();
  const [acted] = useShared<ShelfActed>("stores:shelfActions", {});
  const [merges] = useShared<MergeDecisions>("stores:merges", {});

  // Allow a direct link to a section, e.g. /stores#vault.
  useEffect(() => {
    const h = window.location.hash.slice(1) as Tab;
    if (TABS.includes(h)) setTab(h);
  }, []);

  const tiles = (shelf ?? []).filter((i) => i.status !== "healthy" && !acted[i.id]).length;
  const open = (implants ?? []).filter(isUnreconciled).length;
  const dups = (groups ?? []).filter((g) => !merges[g.id]).length;

  return (
    <>
      <WorkspaceHeader
        waiting={tiles + open + dups}
        waitingLabel="Waiting for your decision"
        waitingHint={`${tiles} tiles · ${open} implants · ${dups} duplicate groups`}
        subtitle="Four stores, one shelf map. Clear what needs a decision, close every implant, keep the item master clean."
        actions={
          <Button asChild variant="outline" size="lg">
            <Link href="/pharmacy/procurement">
              Procurement and imports <ArrowUpRight />
            </Link>
          </Button>
        }
      />

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)} className="gap-4">
        <TabsList className="h-9 group-data-horizontal/tabs:h-9">
          <TabsTrigger value="shelf" className="px-3" data-testid="tab-shelf">
            <Boxes /> Shelf map <Count n={tiles} />
          </TabsTrigger>
          <TabsTrigger value="vault" className="px-3" data-testid="tab-vault">
            <LockKeyhole /> Implant vault <Count n={open} />
          </TabsTrigger>
          <TabsTrigger value="master" className="px-3" data-testid="tab-master">
            <GitMerge /> Item master <Count n={dups} />
          </TabsTrigger>
          <TabsTrigger value="score" className="px-3" data-testid="tab-score">
            <Trophy /> Scoring and drill
          </TabsTrigger>
        </TabsList>
        <TabsContent value="shelf">
          <ShelfMap />
        </TabsContent>
        <TabsContent value="vault">
          <ImplantVault />
        </TabsContent>
        <TabsContent value="master">
          <ItemMaster />
        </TabsContent>
        <TabsContent value="score">
          <Scoring />
        </TabsContent>
      </Tabs>

      <TaskInbox className="mt-6" />
    </>
  );
}

function Count({ n }: { n: number }) {
  if (!n) return null;
  return <span className="tabular rounded-full bg-warning-soft px-1.5 text-[11px] font-semibold text-warning">{n}</span>;
}
