// Insurance desk data access. Mock now; in the pilot these read from the HIS through the Data service.

import { codingCases, deductionMonths, deductionsByDepartment, deductionsByInsurer, deductionsByReason, fixableCauses, insurerQueries, preauthForms } from "@/data/insurance";

export const insuranceApi = {
  preauthForm: async (claimId: string) => preauthForms[claimId] ?? null,
  query: async (claimId: string) => insurerQueries[claimId] ?? null,
  queries: async () => Object.values(insurerQueries),
  codingCase: async (claimId: string) => codingCases[claimId] ?? null,
  codingCases: async () => Object.values(codingCases),
  deductions: async () => ({ months: deductionMonths, byReason: deductionsByReason, byInsurer: deductionsByInsurer, byDepartment: deductionsByDepartment, fixable: fixableCauses }),
};
