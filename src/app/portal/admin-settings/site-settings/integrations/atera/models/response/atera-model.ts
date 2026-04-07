import { PrimeOption } from '../../../../../../../shared/models/prime-option.model';

export interface AteraEnable {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface AteraContactSync {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface AteraContractSync {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface AteraDeviceSync {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface AteraClientCreate {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface AteraKey {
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

export interface AteraDefaultContactType {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface AteraDeviceSyncDeletion {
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
  AteraDeviceSyncDeletion: AteraDeviceSyncDeletion;
  ImportURL: string;
  ToggleAteraDeviceSyncDeletion: string;
  TestPostDataStruct: string;
}

export interface AteraModel {
  Title: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  TestURL: string;
  TestPostDataStruct: string;
  AteraEnable: AteraEnable;
  AteraContactSync: AteraContactSync;
  AteraContractSync: AteraContractSync;
  AteraDeviceSync: AteraDeviceSync;
  AteraClientCreate: AteraClientCreate;
  AteraKey: AteraKey;
  AteraDefaultContactType: AteraDefaultContactType;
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

export interface AteraDeviceTypeMappingModel {
  Title: string;
  ForeignTypes: ForeignType[];
  Dropdowns: Dropdown[];
}

export interface ForeignSite {
  ForeignClientID: number;
  ForeignClientName: string;
  ForeignSiteID: number;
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

export interface AteraSiteMappingsModel {
  Title: string;
  ForeignSites: ForeignSite[];
  CompanyOnChange: string;
  Dropdowns: Dropdown[];
  Sites: Site[];
}

export interface SiteOption {
  ForeignClientID: string;
  options: PrimeOption[];
}

export interface Site {
  ClientID: number | string;
  SiteID: number | string;
  SiteName: string;
  ForeignSiteName: string;
  FacilityID: number | string;
}

export interface AteraDeviceSyncDeletion {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface AteraImportDeviceModel {
  Title: string;
  AteraDeviceSyncDeletion: AteraDeviceSyncDeletion;
  ImportURL: string;
  ImportPostDataStruct: string;
  ToggleAteraDeviceSyncDeletion: string;
  AteraDisableSiteSync?: any;
  AteraSNMPDevicesSync?: any;
}


export interface AteraFolderMappingsModel {
  Title: string;
  ForeignFolders: ForeignFolder[];
  CompanyOnChange: string;
  Dropdowns: Dropdown[];
  Sites: Site[];
}

export interface ForeignFolder {
  ForeignClientID: number;
  ForeignClientName: string;
  ForeignFolderID: number;
  ForeignFolderName: string;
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
