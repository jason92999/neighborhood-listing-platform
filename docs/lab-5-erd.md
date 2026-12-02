
# Lab 5: Entity Relationship Diagram

## 1. Profiles
- id (PK, UUID, references auth.users)
- role
- created_at

## 2. Properties
- id (PK, UUID)
- owner_id (FK -> profiles.id)
- title
- address
- property_type (single-family, condo, townhouse)
- price
- bedrooms
- bathrooms
- sqft
- image_url
- image_alt
- status (unapproved, approved, rejected)
- created_at
- updated_at

## 3. Sponsors
- id (PK, UUID)
- business_name
- description
- image_url
- image_alt
- link_url
- active_status
- created_at

## 4. Property Sponsors
- property_id (PK, FK -> properties.id)
- sponsor_id (PK, FK -> sponsors.id)
- created_at

## 5. Inquiries
- id (PK, UUID)
- property_id (FK -> properties.id)
- user_id (FK -> profiles.id)
- message
- created_at

## Entity Relationships
- One profile can own multiple properties.
- One property can have multiple sponsors.
- One sponsor can sponsor multiple properties.
- One property can receive multiple inquiries.
- One profile can submit multiple inquiries.

## Database Security Rules
- Public users can read approved properties.
- Public users can read active sponsors.
- Public users can read sponsor links only for approved properties and active sponsors.
- Authenticated owners can edit only their own unapproved properties.
- Other users cannot edit another owner's properties.
- Owners cannot approve their own properties.
- Only authenticated users can submit inquiries for approved properties.
- Inquiry senders and property owners can read related inquiries.
- Administrators require server-side authorization.
- Row-Level Security (RLS) is enabled on all four new tables.

## Deletion Behavior
- Deleting a property can delete its property_sponsors records (ON DELETE CASCADE).
- Deleting a property is restricted when associated inquiries exist (ON DELETE RESTRICT).
- Deleting a sponsor can delete its property_sponsors records (ON DELETE CASCADE).
- Deleting a profile is restricted when owned properties or inquiries reference it (ON DELETE RESTRICT).
- Profiles reference Supabase auth.users with ON DELETE CASCADE.
