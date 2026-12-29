// Stores adapter (STOCK-01 to STOCK-05). Mock now; in the pilot this reads the stores and
// consignment modules of the HIS through the Data service.
import { consumptionInfo, drill, duplicateGroups, implants, scoreStrip, shelfItems, storeLeague, wardIndentLeague, type DuplicateGroup, type ImplantUnit, type ShelfItem } from "@/data/stores";

export const storesApi = {
  shelf: async (): Promise<ShelfItem[]> => shelfItems,
  implants: async (): Promise<ImplantUnit[]> => implants,
  duplicates: async (): Promise<DuplicateGroup[]> => duplicateGroups,
  score: async () => ({ scoreStrip, storeLeague, wardIndentLeague, consumptionInfo }),
  drill: async () => drill,
};
