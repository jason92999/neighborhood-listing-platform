
export type SponsorCandidate = {
  id: string;
  business_name: string;
  description: string | null;
  image_url: string | null;
  image_alt: string | null;
  link_url: string | null;
  active_status: boolean;
  campaign_start: string | null;
  campaign_end: string | null;
  target_zip: string | null;
  placement: string | null;
  radius_miles: number | null;
  target_latitude: number | null;
  target_longitude: number | null;
  priority: number;
};

export type SponsorContext = {
  propertyZip: string;
  propertyLatitude?: number;
  propertyLongitude?: number;
  placement: "homepage" | "property";
  now?: string;
};

function calculateDistanceMiles(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const earthRadiusMiles = 3958.8;
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

  const latitudeDifference = toRadians(lat2 - lat1);
  const longitudeDifference = toRadians(lon2 - lon1);

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(longitudeDifference / 2) ** 2;

  return (
    2 *
    earthRadiusMiles *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  );
}

export function selectSponsor(
  context: SponsorContext,
  candidates: SponsorCandidate[]
): SponsorCandidate | null {
  const now = new Date(context.now ?? new Date().toISOString());

  if (Number.isNaN(now.getTime())) {
    return null;
  }

  const eligibleSponsors = candidates.filter((sponsor) => {
    if (!sponsor.active_status) return false;
    if (!sponsor.campaign_start || !sponsor.campaign_end) return false;
    if (!sponsor.placement) return false;

    const start = new Date(sponsor.campaign_start);
    const end = new Date(sponsor.campaign_end);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return false;
    }

    if (now < start || now > end) return false;
    if (sponsor.placement !== context.placement) return false;

    // Exact ZIP matches are eligible.
    if (sponsor.target_zip === context.propertyZip) {
      return true;
    }

    // Nearby matching requires coordinates and a positive radius.
    if (
      sponsor.radius_miles === null ||
      sponsor.radius_miles <= 0 ||
      sponsor.target_latitude === null ||
      sponsor.target_longitude === null ||
      context.propertyLatitude === undefined ||
      context.propertyLongitude === undefined
    ) {
      return false;
    }

    const distance = calculateDistanceMiles(
      context.propertyLatitude,
      context.propertyLongitude,
      sponsor.target_latitude,
      sponsor.target_longitude
    );

    return distance <= sponsor.radius_miles;
  });

  // Higher priority wins. Sponsor ID breaks ties consistently.
  eligibleSponsors.sort(
    (a, b) => b.priority - a.priority || a.id.localeCompare(b.id)
  );

  return eligibleSponsors[0] ?? null;
}
