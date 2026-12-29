// Pharmacy adapter (PH-01 to PH-04). Mock now; in the pilot this reads the pharmacy module of the HIS
// and the licensed drug database through the Data and AI services.
import { alertStats, dischargeMedRequests, prescriptions, purchaseOrders, recallBatches, type Prescription, type PurchaseOrder, type RecallBatch } from "@/data/pharmacy";
import type { StockItem } from "@/data/stock";
import { ai, type RxFlag } from "./ai";
import { data } from "./data";
import { sleep } from "./stream";

export type { Prescription, PurchaseOrder, RecallBatch, RxFlag, StockItem };

export const pharmacyApi = {
  prescriptions: async (): Promise<Prescription[]> => prescriptions,
  /** Flags for every prescription in the queue, keyed by prescription id. */
  flags: async (): Promise<Record<string, RxFlag[]>> => {
    const pairs = await Promise.all(prescriptions.map(async (rx) => [rx.id, await ai.checkPrescription(rx.id)] as const));
    return Object.fromEntries(pairs);
  },
  alertStats: async () => alertStats,
  dischargeMedRequests: async () => dischargeMedRequests,
  stock: async (): Promise<StockItem[]> => data.stock(),
  purchaseOrders: async (): Promise<PurchaseOrder[]> => purchaseOrders,
  /** Batch number → everyone who received it. Null when no dispensing record has this batch. */
  traceBatch: async (batch: string): Promise<RecallBatch | null> => {
    await sleep(900);
    return recallBatches.find((b) => b.batch.toLowerCase() === batch.trim().toLowerCase()) ?? null;
  },
  recallSuggestions: async () => recallBatches.map((b) => ({ batch: b.batch, item: b.item })),
};
