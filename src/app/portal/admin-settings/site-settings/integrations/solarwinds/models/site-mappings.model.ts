import { PrimeOption } from '../../../../../../shared/models/prime-option.model';

export interface SiteMappingsModel {
  Title: string;
  ForeignSites: ForeignSite[];
  CompanyOnChange: string;
  SiteOnChange: string;
  Dropdowns: Dropdown[];
  Sites: Site[];
  Facilites: Facility[];
  Message?: string;
  Status?: boolean;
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
  ForeignClientID: string;
  ForeignClientName: string;
  ForeignSiteID: string;
  ForeignSiteName: string;
  Source: string;
  MappedClientID: number | string;
  MappedClientName: string;
  MappedSiteID: number | string;
  MappedSiteName: string;
  MappedFacilityID: number | string;
  MappedFacilityName: string;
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

export interface MappedSite {
  SiteID: number;
  Name: string;
}

export interface MappedFacility {
  SiteFacilities: SiteFacilityItem[];
}

export interface SiteFacilityItem {
  FacilityID: string;
  Name: string;
  Selected: boolean;
}

export interface SiteOption {
  ForeignSiteID: string;
  options: PrimeOption[];  
}

export interface FacilityOption {
  ForeignSiteID: string;
  options: PrimeOption[]; 
}
