import { createSupabaseServerClient } from "../lib/supabaseServer";
import {
  selectSponsor,
  type SponsorCandidate,
} from "../lib/sponsor/selectSponsor";
import SponsorImpression from "./SponsorImpression";

type MatchedSponsorProps = {
  propertyZip: string;
  propertyLatitude?: number;
  propertyLongitude?: number;
};

export default async function MatchedSponsor({
  propertyZip,
  propertyLatitude,
  propertyLongitude,
}: MatchedSponsorProps) {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("sponsors")
    .select(
      "id, business_name, description, image_url, image_alt, link_url, active_status, campaign_start, campaign_end, target_zip, placement, radius_miles, target_latitude, target_longitude, priority"
    )
    .eq("active_status", true)
    .eq("placement", "property");

  const candidates = (data ?? []) as SponsorCandidate[];

  const sponsor = error
    ? null
    : selectSponsor(
        {
          propertyZip,
          propertyLatitude,
          propertyLongitude,
          placement: "property",
        },
        candidates
      );

  if (!sponsor) {
    return (
      <aside className="my-6 rounded-lg border border-gray-300 bg-gray-50 p-4">
        <span className="text-xs font-bold uppercase tracking-wider text-gray-600">
          Local Partner
        </span>
        <p className="mt-2 text-sm text-gray-700">
          No sponsor is currently available for ZIP code {propertyZip}.
        </p>
      </aside>
    );
  }

  return (
    <aside className="my-6 rounded-lg border border-amber-300 bg-amber-50 p-4">
      <SponsorImpression
        sponsorId={sponsor.id}
        placement="property"
        pageContext="property"
      />

      <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
        Sponsored
      </span>

      <h2 className="mt-2 text-lg font-bold text-gray-900">
        {sponsor.business_name}
      </h2>

      {sponsor.description && (
        <p className="mt-1 text-sm text-gray-700">
          {sponsor.description}
        </p>
      )}

      <a
        href={`/api/sponsors/${sponsor.id}/click`}
        className="mt-3 inline-block text-sm font-semibold text-blue-700 underline"
      >
        Learn More
      </a>
    </aside>
  );
}