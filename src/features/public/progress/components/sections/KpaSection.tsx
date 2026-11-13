import useAllKpasImplementation from "../../hooks/useAllKpas"
import { mapKpasResourcePercent } from "../../mappers/kpa.data.mapper";
import HorizontalMultiBarChart from "../charts/HorizontalMultiBarChart";
import Contribution100BarChart from "../charts/Contribution100BarChart";
import type { ContributionData } from "../../types/progress.selected.type";
import { Currency } from "@/features/currency/models/Currency";

interface KpaSectionProps {
  countryId?: number;
  currency?: Currency;
}

interface KpaWithAgencies {
  id: number;
  name: string;
  agencies?: ContributionData[];
  donors_budget?: ContributionData[];
}

export default function KpaSection({ countryId, currency }: KpaSectionProps){
  const { data, isLoading, error } = useAllKpasImplementation(countryId);

  return (
    <div className="w-full flex flex-col justify-center items-center">
      <div className="w-5/7 flex justify-center mb-20">
        <h1 className="mb-4 second-head-label font-light">All Key Priority Areas</h1>
      </div>
      <div className="w-full flex justify-center">
        <div className="w-5/7">
          <h1 className="third-head-label">Degree of Implementation</h1>
          <h3 className="mt-6">
            The degree of implementation is represented as a percentage, indicating the extent
            of accomplishment for each Key Priority Area (KPA) by averaging out the progress on
            implementation of the Measures linked to it.
          </h3>
        </div>
      </div>
      <div className="w-full flex flex-col items-center py-7 justify-center">
        <div className="w-5/7 lg:w-3/7 flex flex-col justify-center items-center gap-10">
          {isLoading && <p>Loading...</p>}
          {error && <p>Error loading data</p>}
          {data && <HorizontalMultiBarChart data={data.kpas} />}
        </div>
      </div>
      <div className="w-full flex justify-center">
        <div className="w-5/7">
          <h1 className="third-head-label">Resources allocated</h1>
          <h3 className="mt-6">
            This graph presents the total funding allocated to projects implementing the measures, aggregated by Key Priority Area (KPA).
          </h3>
        </div>
      </div>
      <div className="w-full flex flex-col items-center py-7 justify-center">
        <div className="w-5/7 lg:w-3/7 flex flex-col justify-center items-center gap-10">
          {isLoading && <p>Loading...</p>}
          {error && <p>Error loading data</p>}
          {data && (
            <HorizontalMultiBarChart
              data={mapKpasResourcePercent(data.kpas, data.resource)}
              label={`Budget Allocation: ${currency?.formatMillions(data.resource) ?? Currency.formatPlain(data.resource)}.`}
            />
          )}
        </div>
      </div>
      <div className="w-full flex justify-center">
        <div className="w-5/7">
          <h1 className="third-head-label">Implementing agencies’ contribution to implementation</h1>
          <h3 className="mt-6">
            This statistic shows the percentage contribution of each agency to the implementation of each Key Priority Area (KPA). Within each KPA, the contributions of all agencies add up to 100%.
          </h3>
        </div>
      </div>
      <div className="w-full flex flex-col items-center py-7 justify-center">
        <div className="w-5/7 lg:w-3/7 flex flex-col justify-center items-center gap-10">
          {isLoading && <p>Loading...</p>}
          {error && <p>Error loading data</p>}
          {data && (data.kpas as KpaWithAgencies[]).map((kpa) => (
            <Contribution100BarChart
              key={kpa.id}
              title={kpa.name}
              data={kpa.agencies ?? []}
              exportFileName={`agencies-contribution-${kpa.id}`}
              emptyMessage="No implementing agencies have been reported for this KPA yet."
            />
          ))}
        </div>
      </div>
      <div className="w-full flex justify-center">
        <div className="w-5/7">
          <h1 className="third-head-label">Share of budget provided by donor</h1>
          <h3 className="mt-6">
            This statistic shows the share of funding provided by each donor partner within each Key Priority Area (KPA). Within each KPA, the shares of all donors add up to 100%.
          </h3>
        </div>
      </div>
      <div className="w-full flex flex-col items-center py-7 justify-center">
        <div className="w-5/7 lg:w-3/7 flex flex-col justify-center items-center gap-10">
          {isLoading && <p>Loading...</p>}
          {error && <p>Error loading data</p>}
          {data && (data.kpas as KpaWithAgencies[]).map((kpa) => (
            <Contribution100BarChart
              key={kpa.id}
              title={kpa.name}
              data={kpa.donors_budget ?? []}
              exportFileName={`donors-budget-${kpa.id}`}
              emptyMessage="No donor funding has been reported for this KPA yet."
            />
          ))}
        </div>
      </div>
    </div>
  );
}
