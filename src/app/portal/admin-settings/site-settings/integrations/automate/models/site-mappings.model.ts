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

export interface Dropdown {
  Clients: Client[];
}

export interface Client {
  ClientID: string;
  ClientName: string;
  Selected: boolean;
}

export interface ForeignSite {
  ForeignClientID: number;
  ForeignClientName: string;
  ForeignSiteID: number;
  ForeignSiteName: string;
  ForeignClientSiteName: string;
  Source: string;
  MappedClientID: number | string;
  MappedClientName: string;
  MappedSiteID: number | string;
  MappedSiteName: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  NewCompanyNewSitePostDataStruct: string;
  ExistingCompanyNewSitePostDataStruct: string;
  ExistingCompanyExistingSitePostDataStruct: string;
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
