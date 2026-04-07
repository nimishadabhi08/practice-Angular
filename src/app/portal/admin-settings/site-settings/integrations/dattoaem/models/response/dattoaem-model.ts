import { PrimeOption } from '../../../../../../../shared/models/prime-option.model';

export interface AEMEnable {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface AEMDisableSiteSync {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface RadioOption {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface Option {
  RadioOptions: RadioOption[];
}

export interface AEMServer {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface AEMKey {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface AEMSecretKey {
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
  AEMDisableSiteSync: AEMDisableSiteSync;
}

export interface AEMModel {
  Title: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  TestURL: string;
  TestPostDataStruct: string;
  AEMEnable: AEMEnable;
  AEMServer: AEMServer;
  AEMKey: AEMKey;
  AEMSecretKey: AEMSecretKey;
  Tabs: Tab[];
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

export interface AEMSiteSettingModel {
  Title: string;
  ForeignSites: ForeignSite[];
  CompanyOnChange: string;
  Dropdowns: Dropdown[];
  Sites: Site[];
  Response: string;
}

export interface ForeignType {
  ForeignTypeID: string;
  ForeignType: string;
  Source: string;
  DeviceTypeID: string;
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

export interface DeviceTypeMappingModel {
  Title: string;
  ForeignTypes: ForeignType[];
  Dropdowns: DeviceTypeDropdown[];
}

export interface SiteOption {
  ForeignSiteID: string;
  options: PrimeOption[];
}
