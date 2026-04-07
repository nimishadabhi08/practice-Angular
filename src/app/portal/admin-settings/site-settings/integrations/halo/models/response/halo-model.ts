import { PrimeOption } from '../../../../../../../shared/models/prime-option.model';

export interface HaloEnable {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface HaloContactSync {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface HaloContractSync {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface HaloDeviceSync {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface HaloClientCreate {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface HaloClientID {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface HaloClientSecret {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface HaloAuthURL {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface HaloURL {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface RadioOption {
  ContactTypeID: string;
  ContactType: string;
  Selected: boolean;
}

export interface Option {
  RadioOptions: RadioOption[];
}

export interface HaloDefaultContactType {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface HaloDeviceSyncDeletion {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface Tab {
  Title: string;
  URL: string;
  HaloDeviceSyncDeletion: HaloDeviceSyncDeletion;
  ImportURL: string;
  ToggleHaloDeviceSyncDeletion: string;
  TestPostDataStruct: string;
}

export interface HaloModel {
  Title: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  TestURL: string;
  TestPostDataStruct: string;
  HaloEnable: HaloEnable;
  HaloContactSync: HaloContactSync;
  HaloContractSync: HaloContractSync;
  HaloDeviceSync: HaloDeviceSync;
  HaloClientCreate: HaloClientCreate;
  HaloClientID: HaloClientID;
  HaloClientSecret: HaloClientSecret;
  HaloAuthURL: HaloAuthURL;
  HaloTenant: HaloAuthURL;
  HaloURL: HaloURL;
  HaloDefaultContactType: HaloDefaultContactType;
  Tabs: Tab[];
}

export interface ForeignType {
  ForeignTypeID: string;
  ForeignType: string;
  Source: string;
  DeviceTypeID: number;
  DeviceTypeName: string;
  DHCP: any;
  Action: string;
  Method: string;
  UpdateURL: string;
  DeviceTypePostDataStruct: string;
  DHCPPostDataStruct: string;
}

export interface DeviceType {
  DeviceTypeID: string;
  DeviceTypeCingular: string;
  Selected: boolean;
}

export interface Dropdown {
  DeviceTypes: DeviceType[];
}

export interface HaloDeviceTypeMappingModel {
  Title: string;
  ForeignTypes: ForeignType[];
  Dropdowns: Dropdown[];
}

export interface ForeignSite {
  ForeignClientID: number;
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

export interface HaloSiteMappingsModel {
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

export interface HaloDeviceSyncDeletion {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface HaloImportDeviceModel {
  Title: string;
  HaloDeviceSyncDeletion: HaloDeviceSyncDeletion;
  ImportURL: string;
  ImportPostDataStruct: string;
  ToggleHaloDeviceSyncDeletion: string;
  HaloDisableSiteSync?: any;
}
