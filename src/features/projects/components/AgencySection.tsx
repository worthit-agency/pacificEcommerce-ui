// projects/components/AgencySection.tsx
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { UseProjectFormReturn } from "../hooks/useProjectForm";
import { AgencyRow } from "./AgencyRow";
import { sharesAddUpTo100, sumShares } from "../types/project.schema";

interface Props {
  form: UseProjectFormReturn;
  totalAgencies: number | null;
  /** Builds the options fetcher of a row, given the agencies the other rows already picked */
  fetchAgencies: (excludeIds: number[]) => (params: any) => Promise<any>;
}

export function AgencySection({ form, totalAgencies, fetchAgencies }: Props) {
  const { form: rhf, agenciesFA, agencies, getMaxForAgency, } = form;
  const excludedByOtherRows = (rowIndex: number): number[] =>
    (agencies ?? []).filter((_: any, i: number) => i !== rowIndex).map((a: any) => a?.id).filter((id: any): id is number => typeof id === "number" && id > 0);

  const hasUnselected = agencies?.some((a: any) => !a?.id);
  const reachedLimit = typeof totalAgencies === "number" && agenciesFA.fields.length >= totalAgencies;

  return (
    <div className="flex flex-col space-y-4">
      <Label className="text-gray-700">SELECT AGENCY / AGENCIES</Label>

      {agenciesFA.fields.map((field, index) => (
        <div key={field.id}>
          <AgencyRow
            index={index}
            agency={agencies?.[index]}  
            getMaxForContributor={getMaxForAgency}
            setValue={rhf.setValue}
            removeAgency={agenciesFA.remove}
            fetchAgencies={fetchAgencies(excludedByOtherRows(index))}
          />

          {Array.isArray(rhf.formState.errors.agencies) &&
            rhf.formState.errors.agencies[index]?.id && (
              <p className="text-sm text-red-600 mt-1">
                {rhf.formState.errors.agencies[index]?.id?.message as string}
              </p>
            )}
        </div>
      ))}

      {agenciesFA.fields.length > 0 && (
        <p className={`text-sm ${sharesAddUpTo100(agencies) ? "text-green-700" : "text-red-600"}`}>
          Total: {Math.round(sumShares(agencies) * 100) / 100}% (must add up to 100%)
        </p>
      )}

      {rhf.formState.errors.agencies && (
        <p className="text-sm text-red-600">
          {rhf.formState.errors.agencies.message as string}
        </p>
      )}

      {reachedLimit ? (
        <p className="text-sm text-gray-500">
          All agencies have been selected.
        </p>
      ) : totalAgencies === null ? (
        <p className="text-sm text-gray-400">Loading agencies info…</p>
      ) : 
        <Button type="button" className="btn-tertiary w-fit" disabled={hasUnselected || reachedLimit} onClick={() => agenciesFA.append({ id: 0, name: "", url: "", contribution: 0 })} >
          + Add agency
        </Button>
      }
    </div>
  );
}
