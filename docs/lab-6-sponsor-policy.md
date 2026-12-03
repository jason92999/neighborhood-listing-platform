# Lab 6: Sponsor Matching Policy

## Purpose

The sponsor matching engine selects eligible sponsors for property listings using predictable geographic and campaign rules.

The system uses property location and sponsor campaign settings. It does not use sensitive personal information or individual user profiles.

## Eligibility Rules

A sponsor must meet all of the following requirements:

1. The sponsor must have an active status.
2. The current date must fall within the campaign start and end dates.
3. The sponsor's placement must match the requested placement.
4. The property must match the sponsor's target ZIP code or fall within the sponsor's configured geographic radius.

Sponsors without valid campaign dates or required matching information are not eligible.

## Geographic Matching

The engine supports two matching methods:

- **Exact ZIP match:** The property's ZIP code matches the sponsor's target ZIP code.
- **Radius match:** The property has coordinates within the sponsor's configured radius, measured from the sponsor's target coordinates.

A radius match requires valid coordinates and a positive radius.

## Deterministic Selection

When multiple sponsors qualify:

1. The sponsor with the highest priority is selected.
2. If priorities are equal, the sponsor with the alphabetically first ID is selected.

This makes selection predictable and repeatable for the same inputs.

## Privacy and Fairness

The matching engine uses property location and sponsor campaign settings only.

It does not use:

- Race or ethnicity
- Religion
- Gender
- Income
- Credit score
- Personal browsing history
- Individual user identity

The system is designed to avoid sensitive or individualized housing-related targeting.

## Fallback Behavior

If no sponsor meets the eligibility requirements, the selector returns `null`.

The application displays a fallback message instead of selecting an ineligible sponsor.

## Advertising Disclosure

Every sponsored placement displays a clear **Sponsored** disclosure next to the sponsor content.

## Click Safety

Sponsor click destinations are retrieved from the stored sponsor record on the server.

The application does not trust destination URLs supplied directly by the browser.

The redirect endpoint checks that the sponsor is active and that its stored destination uses HTTPS. Destinations that fail validation are rejected.

## Impression Tracking

The class version records only the information needed to understand sponsor placement performance:

- Sponsor ID
- Placement
- Timestamp
- Coarse page context

The system does not store visitor IP addresses or sensitive personal information.

Impressions are recorded through a server-side API endpoint after the sponsored placement appears.

## Testing

The sponsor matching tests cover:

- Exact ZIP matching
- Different ZIP rejection
- Nearby properties within the configured radius
- Properties outside the configured radius
- Inactive sponsors
- Expired campaigns
- Campaigns that have not started
- Placement mismatches
- Priority selection
- Stable ID tie-breaking
- No eligible sponsor fallback

The selector is implemented as a pure function so its behavior can be tested independently of the user interface.