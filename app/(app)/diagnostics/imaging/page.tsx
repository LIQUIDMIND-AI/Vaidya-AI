"use client";

// DX-04: Scan prep and safety (radiographer, persona 18) · DX-05: Radiology reporting (radiologist, persona 19).

import { useShared } from "@/lib/store/demo";
import { Radiology } from "@/components/diagnostics/radiology";
import { ScanPrep } from "@/components/diagnostics/scan-prep";
import { RoleOwner } from "@/components/diagnostics/shared";
import { PageHeader } from "@/components/kit";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { dxApi } from "@/lib/adapters/diagnostics";
import { useQuery } from "@/lib/adapters/hooks";

export default function ImagingPage() {
  const bookings = useQuery("dx:scans", () => dxApi.scanBookings());
  const studies = useQuery("dx:studies", () => dxApi.studies());
  const [tab, setTab] = useShared("dx:imagingTab", "prep");
  const owner = tab === "prep" ? <RoleOwner name="Imran Khan" role="Radiographer" /> : <RoleOwner name="Dr Nandini Bhat" role="Radiologist" />;
  return (
    <div>
      <PageHeader
        eyebrow="Diagnostics · Imaging"
        title={tab === "prep" ? "Scan prep and safety" : "Radiology reporting"}
        description={
          tab === "prep"
            ? "No scan cancelled at the door: implants, kidney function and allergies are checked from the record as soon as the slot is booked."
            : "The question and the old reports beside you, your dictation in the template, and urgent findings that are acknowledged on the record."
        }
        actions={owner}
      />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="prep" className="px-3">
            Scan prep &amp; safety
          </TabsTrigger>
          <TabsTrigger value="reporting" className="px-3">
            Radiology reporting
          </TabsTrigger>
        </TabsList>
        <TabsContent value="prep">{bookings ? <ScanPrep bookings={bookings} /> : <Skeleton className="h-[32rem] rounded-xl" />}</TabsContent>
        <TabsContent value="reporting">{studies ? <Radiology studies={studies} /> : <Skeleton className="h-[32rem] rounded-xl" />}</TabsContent>
      </Tabs>
    </div>
  );
}
