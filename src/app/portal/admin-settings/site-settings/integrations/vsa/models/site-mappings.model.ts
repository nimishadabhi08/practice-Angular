import { PrimeOption } from '../../../../../../shared/models/prime-option.model';

export interface SiteMappingModel {
  Title: string;
  ForeignSites: ForeignSite[];
  CompanyOnChange: string;
  Dropdowns: Dropdown[];
  Sites: Site[];
  Status?: boolean;
  Message?: string;
}

export interface Site {
  ClientID: number | string;
  SiteID: number | string;
  SiteName: string;
  ForeignSiteName: string;
  FacilityID: number | string;
}

export interface Dropdown {
  Clients: Client[];
}

export interface Client {
  ClientID: string;
  ClientName: string;
  Selected: boolean;
}

export interface ForeignSite {
  ForeignClientID: string;
  ForeignClientName: string;
  ForeignSiteID: string;
  ForeignSiteName: string;
  Source: string;
  MappedClientID: string;
  MappedClientName: string;
  MappedSiteID: string;
  MappedSiteName: string;
}

export interface SiteOption {
  identifier: string;
  options: PrimeOption[];
}
