"use client";

// CW-03: Follow-up planner. CW-04: Family updates.

import { HeartHandshake, MessageCircleReply } from "lucide-react";
import { FamilyUpdates } from "@/components/caseworker/family-updates";
import { FollowUpPlanner } from "@/components/caseworker/followups";
import { PageHeader } from "@/components/kit";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useShared } from "@/lib/store/demo";

export default function FollowupsPage() {
  const [tab, setTab] = useShared<string>("caseworker:followTab", "followups");
  return (
    <div>
      <PageHeader
        title="Follow-ups and family updates"
        description="Messages to patients who have gone home and to the families of those still admitted, drafted in their language. A person approves every message, and anything clinical goes to a doctor."
      />
      <Tabs value={tab} onValueChange={setTab} className="gap-5">
        <TabsList className="h-9!">
          <TabsTrigger value="followups" className="px-3" data-testid="tab-followups">
            <MessageCircleReply /> Follow-up planner
          </TabsTrigger>
          <TabsTrigger value="family" className="px-3" data-testid="tab-family">
            <HeartHandshake /> Family updates
          </TabsTrigger>
        </TabsList>
        <TabsContent value="followups">
          <FollowUpPlanner />
        </TabsContent>
        <TabsContent value="family">
          <FamilyUpdates />
        </TabsContent>
      </Tabs>
    </div>
  );
}
