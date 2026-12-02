
# Lab 5: AI Collaboration Log

## Project
Neighborhood Listing Platform

## AI Tool 1: ChatGPT

### Prompt
Reviewed the proposed PostgreSQL schema and RLS plan as a defensive database engineer. Requested feedback on primary keys, foreign keys, ownership, privilege escalation, validation, cascade deletion, RLS policies, service-role credentials, and security tests.

### Useful Output
- Preserve existing profiles table.
- Enforce property ownership using auth.uid().
- Use USING and WITH CHECK for owner updates.
- Prevent owners from approving their own listings.
- Protect inquiries from public access.
- Keep service-role credentials server-only.
- Test anonymous, owner, other-user, and administrator access.

### Rejected or Modified Output
- Do not recreate existing database tables.
- Do not use service-role client for routine public reads.
- Do not allow owners to approve their own listings.
- Do not expose raw database errors to users.

## AI Tool 2: Google Gemini

### Prompt
Used the same defensive database engineer review prompt submitted to ChatGPT.

### Useful Output
- Add indexes to FK columns.
- Composite PK property_sponsors.
- Prevent sponsor manipulation by property owners.
- Protect inquiry privacy.
- Consider triggers for approval protection.
- Review cascade deletion.
- Test anonymous/authenticated access.

### Rejected or Modified Output
- Do not blindly use CREATE TABLE IF NOT EXISTS because it can hide schema differences.
- Adapt SQL test column names to actual database schema.
- Do not allow public access to private inquiries.
- Do not allow client-side administrator authorization.

## Comparison and Decisions
Both AI tools agreed ownership enforcement, RLS, service-role security, and inquiry privacy are essential.

Gemini additionally emphasized FK indexing and sponsor manipulation.

Final implementation preserves existing tables and adds four Lab 5 tables.

## Verification

- [x] Review recommendations against existing database.
- [x] Implement numbered migration.
- [x] Apply migration to development Supabase.
- [x] Seed fictional property and sponsor data.
- [x] Enable RLS on all four new tables.
- [x] Test anonymous property and sponsor reads.
- [x] Test owner property access.
- [x] Test other-user property access.
- [x] Verify owners cannot approve their own listings.
- [x] Verify other users cannot update another owner's listing.
- [x] Test inquiry insertion for approved and unapproved properties.
- [x] Verify anonymous users cannot access inquiries.
- [x] Verify unauthenticated API POST returns 401.
- [x] Verify invalid API POST data returns 400.
- [x] Verify unauthenticated API PATCH returns 401.
- [x] Verify GET properties API returns 200.
- [x] Run TypeScript check with no errors.
- [ ] Test authenticated POST and PATCH through the API.
- [ ] Test property-owner access to another user's inquiry using a second test account.
- [ ] Verify service-role credentials are absent from Git history.
- [ ] Verify migration in a clean development environment.

### Testing Limitations
The website currently has no login interface, so authenticated POST and PATCH API tests were not completed.

Only one existing profile was available. Testing property-owner access to another user's inquiry was not fully verified.

### API Test Results

| Test | Expected Result | Actual Result |
|---|---|---|
| GET properties | 200 | 200 |
| POST without authentication | 401 | 401 |
| POST invalid data | 400 | 400 |
| PATCH without authentication | 401 | 401 |

## Commit Information
Commit: Pending implementation.

Student: Jason Yacoob

