import { PrimeOption } from '../../../../../../../shared/models/prime-option.model';

export interface DomotzEnable {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface DomotzDisableSiteSync {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface DomotzServer {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface DomotzAPIKey {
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
  DomotzDisableSiteSync: DomotzDisableSiteSync;
}

export interface DomotzModel {
  Title: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  TestURL: string;
  TestPostDataStruct: string;
  DomotzEnable: DomotzEnable;
  DomotzServer: DomotzServer;
  DomotzAPIKey: DomotzAPIKey;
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

export interface DomotzSiteSettingModel {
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

export interface DomotzDeviceTypeMappingsModel {
  Title: string;
  ForeignTypes: ForeignType[];
  Dropdowns: DeviceTypeDropdown[];
}
