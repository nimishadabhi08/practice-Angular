import { PrimeOption } from '../../../../../../shared/models/prime-option.model';

export interface SiteMappingModel {
  Title: string;
  ForeignSites: ForeignSite[];
  CompanyOnChange: string;
  Dropdowns: Dropdown[];
  Sites: Site[];
  Facilites: Facilite[];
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

export interface Facilite {
  SiteID: number | string;
  FacilityID: number | string;
  FacilityName: string;
}

export interface ForeignSite {
  ForeignClientID: string;
  ForeignClientName: string;
  ForeignSiteID: number;
  ForeignSiteName: string;
  Source: string;
  MappedClientID: number | string;
  MappedClientName: string;
  MappedSiteID: number | string;
  MappedSiteName: string;
}

export interface Site {
  ClientID: number | string;
  SiteID: number | string;
  SiteName: string;
  ForeignSiteName: string;
  FacilityID: number | string;
}

export interface SiteOption {
  identifier: string;
  options: PrimeOption[];
}
