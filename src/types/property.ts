
export interface Sponsor {
  id: string;
  business_name: string;
  description: string | null;
  image_url: string | null;
  image_alt: string | null;
  link_url: string | null;
  active_status: boolean;
}

export interface Property {
  id: string;
  owner_id: string;
  title: string;
  address: string;
  property_type: "single-family" | "condo" | "townhouse";
  price: number;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  image_url: string | null;
  image_alt: string | null;
  zip_code: string | null;
  latitude: number | null;
  longitude: number | null;
  status: "unapproved" | "approved" | "rejected";
  created_at: string;
  updated_at: string;
}
