import { PrimeOption } from '../../../../../../../shared/models/prime-option.model';

export interface DattoEnable {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface DattoPublicKey {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface DattoSecretKey {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface RadioOption {
  DeviceTypeID: string;
  DeviceTypeCingular: string;
  Selected: boolean;
}

export interface Option {
  RadioOptions: RadioOption[];
}

export interface DattoDefaultBackupType {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface Tab {
  Title: string;
  URL: string;
}

export interface DattoBackupModel {
  Title: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  TestURL: string;
  TestPostDataStruct: string;
  DattoEnable: DattoEnable;
  DattoPublicKey: DattoPublicKey;
  DattoSecretKey: DattoSecretKey;
  DattoDefaultBackupType: DattoDefaultBackupType;
  Tabs: Tab[];
}

export interface ForeignSite {
  ForeignClientID: string;
  ForeignClientName: string;
  ForeignSiteID: number;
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

export interface DattoBackupSiteMappingModel {
  Title: string;
  ForeignSites: ForeignSite[];
  Dropdowns: Dropdown[];
  Sites: Site[];
  Response: string;
}

export interface DattoDeleteSyncRadioOption {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface DattoDeleteSyncOption {
  RadioOptions: DattoDeleteSyncRadioOption[];
}

export interface DattoDeleteSync {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: DattoDeleteSyncOption[];
}

export interface DattoImportDeviceSettingModel {
  Title: string;
  DattoDeleteSync: DattoDeleteSync;
  Action: string;
  Method: string;
  ImportURL: string;
  ImportPostDataStruct: string;
  ToggleDeviceDeletionURL: string;
  TestPostDataStruct: string;
}

export interface SiteOption {
  ForeignClientID: string;
  options: PrimeOption[];
}
