import { PrimeOption } from '../../../../../../shared/models/prime-option.model';

export interface SiteMappingModel {
  Title: string;
  ForeignSites: ForeignSite[];
  CompanyOnChange: string;
  SiteOnChange: string;
  Dropdowns: Dropdown[];
  Sites: Site[];
  Facilites: Facility[];
  Status?: boolean;
  Message?: string;
}

export interface Dropdown {
  Clients: Client[];
}

export interface Client {
  ClientID: string;
  ClientName: string;
  Selected: boolean;
}

export interface Facility {
  SiteID: number | string;
  FacilityID: number | string;
  FacilityName: string;
}

export interface ForeignSite {
  ForeignClientID: number;
  ForeignClientName: string;
  ForeignSiteID: number | string;
  ForeignSiteName: string;
  Source: string;
  MappedClientID: string;
  MappedClientName: string;
  MappedSiteID: string;
  MappedSiteName: string;
  MappedFacilityID: string;
  MappedFacilityName: string;
}

export interface Site {
  ClientID: number | string;
  SiteID: number | string;
  SiteName: string;
  ForeignSiteName: string;
  FacilityID: number | string;
}

export interface SiteOption {
  ForeignSiteID: string;
  options: PrimeOption[];
}

export interface FacilityOption {
  ForeignSiteID: string;
  options: PrimeOption[]; 
}
