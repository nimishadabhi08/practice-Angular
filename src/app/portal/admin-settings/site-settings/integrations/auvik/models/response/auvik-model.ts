import { PrimeOption } from '../../../../../../../shared/models/prime-option.model';

export interface AuvikEnable {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface AuvikDisableSiteSync {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface AuvikServer {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface AuvikUsername {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface AuvikAPIKey {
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
}

export interface AuvikModel {
  Title: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  TestURL: string;
  TestPostDataStruct: string;
  AuvikEnable: AuvikEnable;  
  AuvikServer: AuvikServer;
  AuvikUsername: AuvikUsername;
  AuvikAPIKey: AuvikAPIKey;
  Tabs: Tab[];
}

export interface ForeignSite {
  ForeignClientID: string;
  ForeignClientName: string;
  ForeignSiteID: string;
  ForeignSiteName: string;
  Source: string;
  MappedClientID: any;
  MappedClientName: string;
  MappedSiteID: any;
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

export interface AuvikSiteMappingsModel {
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

export interface Site {
  ClientID: number | string;
  SiteID: number | string;
  SiteName: string;
  ForeignSiteName: string;
  FacilityID: number | string;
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

export interface AuvikDeviceTypeMappingsModel {
  Title: string;
  ForeignTypes: ForeignType[];
  Dropdowns: DeviceTypeDropdown[];
}

export interface AuvikImportDevicesSettingsModel {
  Title: string;
  KBTitle: string;
  KBURL: string;
  URL: string;
  AuvikDisableSiteSync: AuvikDisableSiteSync;
}

export interface Company {
  ForeignClientID: number;
  ClientName: string;
  Action: string;
  Method: string;
  ImportURL: string;
  ImportDataStruct: string;
  DevicesImported: boolean;
  Message: ""
}

export interface AuvikMappedCompaniesModel {
  Title: string;
  Message: string;
  DeveloperNote: string;
  Count: number;
  Companies: Company[];
}
