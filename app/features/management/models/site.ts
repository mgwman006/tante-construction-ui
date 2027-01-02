export interface SiteAddress {
  postalCode: number | null;
  houseNumber: number | null;
  streetName: string | null;
  ward: string | null;
  district: string | null;
  city: string | null;
  region: string | null;
  country: string | null;
}

export interface SiteLocation {
  latitude: number | null;
  longitude: number | null;
  address: SiteAddress;
}

export interface SiteCreateDTO {
  name: string;
  description: string;
  propertyId: number | null;
  location: SiteLocation | null;
  createdByUserAccountId: number;
}

export interface SiteDetailsDTO {
  id: number;
  projectId: number;
  name: string;
  description: string | null;
  propertyId: number | null;
  siteStatus: string;
  location: SiteLocation | null;
  createdByUserAccountId: number;
}
