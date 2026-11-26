// projects/components/DonorSection.tsx
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { UseProjectFormReturn } from "../hooks/useProjectForm";
import { DonorRow } from "./DonorRow";
import { sharesAddUpTo100, sumShares } from "../types/project.schema";

interface Props {
  form: UseProjectFormReturn;
  totalDonors: number | null;
  /** Builds the options fetcher of a row, given the donors the other rows already picked */
  fetchDonors: (excludeIds: number[]) => (params: any) => Promise<any>;
}

export function DonorSection({ form, totalDonors, fetchDonors }: Props) {
  const { form: rhf, donorsFA, donors, getMaxForDonor } = form;

  const excludedByOtherRows = (rowIndex: number): number[] =>
    (donors ?? []).filter((_: any, i: number) => i !== rowIndex).map((d: any) => d?.id).filter((id: any): id is number => typeof id === "number" && id > 0);

  const hasUnselected = donors?.some((d: any) => !d?.id);
  const reachedLimit = typeof totalDonors === "number" && donorsFA.fields.length >= totalDonors;


  return (
    <div className="flex flex-col space-y-4">
      <Label className="text-gray-700">SELECT DONOR(S)</Label>

      {donorsFA.fields.map((field, index) => (
        <div key={field.id}>
          <DonorRow index={index} donor={donors?.[index]} getMaxForDonor={getMaxForDonor} setValue={rhf.setValue} removeDonor={donorsFA.remove} fetchDonors={fetchDonors(excludedByOtherRows(index))} />

          {Array.isArray(rhf.formState.errors.donors) &&
            rhf.formState.errors.donors[index]?.id && (
              <p className="text-sm text-red-600 mt-1">
                {rhf.formState.errors.donors[index]?.id?.message as string}
              </p>
            )}
        </div>
      ))}

      {donorsFA.fields.length > 0 && (
        <p className={`text-sm ${sharesAddUpTo100(donors) ? "text-green-700" : "text-red-600"}`}>
          Total: {Math.round(sumShares(donors) * 100) / 100}% (must add up to 100%)
        </p>
      )}

      {rhf.formState.errors.donors && (
        <p className="text-sm text-red-600">
          {rhf.formState.errors.donors.message as string}
        </p>
      )}

      {reachedLimit ? (
        <p className="text-sm py-2 text-gray-500">
          All donors have been selected.
        </p>
      ) : totalDonors === null ? (
        <p className="text-sm text-gray-400">Loading donors info…</p>
      ) : 
        <Button type="button" className="btn-tertiary w-fit" disabled={hasUnselected || reachedLimit} onClick={() =>donorsFA.append({ id: 0, name: "", contribution: 0 })}>
          + Add donor
        </Button>
      }

      
    </div>
  );
}
