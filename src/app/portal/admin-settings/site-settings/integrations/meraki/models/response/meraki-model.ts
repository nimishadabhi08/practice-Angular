import { PrimeOption } from '../../../../../../../shared/models/prime-option.model';

export interface MerakiEnable {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface MerakiDisableSiteSync {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface MerakiServer {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface MerakiAPIKey {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface Tab {
  Title: string;
  URL: string;
  ImportURL: string;
  TestPostDataStruct: string;
  MerakiDisableSiteSync: MerakiDisableSiteSync;
}

export interface MerakiModel {
  Title: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  TestURL: string;
  TestPostDataStruct: string;
  MerakiEnable: MerakiEnable;
  MerakiServer: MerakiServer;
  MerakiAPIKey: MerakiAPIKey;
  Tabs: Tab[];
}


export interface ForeignSite {
  ForeignClientID: number;
  ForeignClientName: string;
  ForeignSiteID: number;
  ForeignSiteName: string;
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

export interface Client {
  ClientID: string;
  ClientName: string;
  Selected: boolean;
}

export interface Dropdown {
  Clients: Client[];
}

export interface Site {
  ClientID: any;
  SiteID: any;
  SiteName: string;
  ForeignSiteName: string;
  FacilityID: any;
}

export interface MerakiSiteSettingModel {
  Title: string;
  ForeignSites: ForeignSite[];
  CompanyOnChange: string;
  Dropdowns: Dropdown[];
  Sites: Site[];
}

export interface SiteOption {
  ForeignSiteID: string;
  options: PrimeOption[];
}

export interface ForeignType {
  ForeignTypeID: string;
  ForeignTypeName: string;
  Source: string;
  DeviceTypeID: any;
  DeviceTypeName: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  DeviceTypePostDataStruct: string;
}

export interface DeviceType {
  DeviceTypeID: string;
  DeviceTypeCingular: string;
  Selected: boolean;
}

export interface DeviceTypeDropdown {
  DeviceTypes: DeviceType[];
}

export interface MerakiDeviceTypeMappingsModel {
  Title: string;
  ForeignTypes: ForeignType[];
  Dropdowns: DeviceTypeDropdown[];
}
