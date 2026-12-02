
import { describe, expect, it } from "vitest";
import { selectSponsor, type SponsorCandidate } from "../src/lib/sponsor/selectSponsor";

function makeSponsor(
  overrides: Partial<SponsorCandidate> = {}
): SponsorCandidate {
  return {
    id: "sponsor-1",
    business_name: "Test Sponsor",
    description: "Test description",
    image_url: null,
    image_alt: null,
    link_url: "https://example.com",
    active_status: true,
    campaign_start: "2026-12-01T00:00:00.000Z",
    campaign_end: "2026-12-31T23:59:59.000Z",
    target_zip: "91101",
    placement: "property",
    radius_miles: null,
    target_latitude: null,
    target_longitude: null,
    priority: 0,
    ...overrides,
  };
}

describe("selectSponsor", () => {
  it("selects a sponsor with an exact ZIP match", () => {
    const result = selectSponsor(
      {
        propertyZip: "91101",
        placement: "property",
        now: "2026-12-15T12:00:00.000Z",
      },
      [makeSponsor()]
    );

    expect(result?.id).toBe("sponsor-1");
  });

  it("rejects a sponsor with a different ZIP code", () => {
    const result = selectSponsor(
      {
        propertyZip: "90012",
        placement: "property",
        now: "2026-12-15T12:00:00.000Z",
      },
      [makeSponsor()]
    );

    expect(result).toBeNull();
  });

  it("matches a nearby property within the sponsor radius", () => {
    const sponsor = makeSponsor({
      target_zip: "90012",
      radius_miles: 2,
      target_latitude: 34.1478,
      target_longitude: -118.1445,
    });

    const result = selectSponsor(
      {
        propertyZip: "90012",
        propertyLatitude: 34.15,
        propertyLongitude: -118.15,
        placement: "property",
        now: "2026-12-15T12:00:00.000Z",
      },
      [sponsor]
    );

    expect(result?.id).toBe("sponsor-1");
  });

  it("rejects a nearby sponsor outside its radius", () => {
    const sponsor = makeSponsor({
      target_zip: "90012",
      radius_miles: 1,
      target_latitude: 34.0611,
      target_longitude: -118.238,
    });

    const result = selectSponsor(
      {
        propertyZip: "91101",
        propertyLatitude: 34.1478,
        propertyLongitude: -118.1445,
        placement: "property",
        now: "2026-12-01T12:00:00.000Z",
      },
      [sponsor]
    );

    expect(result).toBeNull();
  });

  it("rejects inactive sponsors", () => {
    const result = selectSponsor(
      {
        propertyZip: "91101",
        placement: "property",
        now: "2026-12-15T12:00:00.000Z",
      },
      [makeSponsor({ active_status: false })]
    );

    expect(result).toBeNull();
  });

  it("rejects expired campaigns", () => {
    const result = selectSponsor(
      {
        propertyZip: "91101",
        placement: "property",
        now: "2026-12-15T12:00:00.000Z",
      },
      [
        makeSponsor({
          campaign_start: "2026-11-01T00:00:00.000Z",
          campaign_end: "2026-12-01T00:00:00.000Z",
        }),
      ]
    );

    expect(result).toBeNull();
  });

  it("rejects campaigns that have not started", () => {
    const result = selectSponsor(
      {
        propertyZip: "91101",
        placement: "property",
        now: "2026-12-01T12:00:00.000Z",
      },
      [
        makeSponsor({
          campaign_start: "2026-12-15T00:00:00.000Z",
        }),
      ]
    );

    expect(result).toBeNull();
  });

  it("rejects sponsors assigned to a different placement", () => {
    const result = selectSponsor(
      {
        propertyZip: "91101",
        placement: "homepage",
        now: "2026-12-15T12:00:00.000Z",
      },
      [makeSponsor()]
    );

    expect(result).toBeNull();
  });

  it("chooses the highest-priority sponsor", () => {
    const lowerPriority = makeSponsor({
      id: "sponsor-1",
      priority: 5,
    });

    const higherPriority = makeSponsor({
      id: "sponsor-2",
      priority: 10,
    });

    const result = selectSponsor(
      {
        propertyZip: "91101",
        placement: "property",
        now: "2026-12-15T12:00:00.000Z",
      },
      [lowerPriority, higherPriority]
    );

    expect(result?.id).toBe("sponsor-2");
  });

  it("uses sponsor ID to break priority ties", () => {
    const sponsorB = makeSponsor({
      id: "sponsor-b",
      priority: 10,
    });

    const sponsorA = makeSponsor({
      id: "sponsor-a",
      priority: 10,
    });

    const result = selectSponsor(
      {
        propertyZip: "91101",
        placement: "property",
        now: "2026-12-15T12:00:00.000Z",
      },
      [sponsorB, sponsorA]
    );

    expect(result?.id).toBe("sponsor-a");
  });

  it("returns null when no sponsors are eligible", () => {
    const result = selectSponsor(
      {
        propertyZip: "91101",
        placement: "property",
        now: "2026-12-15T12:00:00.000Z",
      },
      []
    );

    expect(result).toBeNull();
  });
});
