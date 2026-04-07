export interface SyncroMSPModel {
  Title: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  TestURL: string;
  TestPostDataStruct: string;
  SyncroMSPEnable: SyncroMSPEnable;
  SyncroMSPServer: SyncroMSPServer;
  SyncroMSPAPIKey: SyncroMSPAPIKey;
  SyncroMSPDefaultContactType: SyncroMSPDefaultContactType;
  SyncroMSPClientCreate: SyncroMSPClientCreate;
  SyncroMSPUpdateCompanyName: SyncroMSPUpdateCompanyName;
  SyncroMSPUpdateCompanySites: SyncroMSPUpdateCompanySites;
  Tabs: Tab[];
}

export interface SyncroMSPEnable {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface SyncroMSPClientCreate {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface SyncroMSPServer {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface SyncroMSPAPIKey {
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

export interface SyncroMSPDefaultContactType {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface SyncroMSPUpdateCompanyName {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface SyncroMSPUpdateCompanySites {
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
}

export interface RadioOption {
  Value: string;
  text: string;
  Selected: boolean;
}

export interface Option {
  RadioOptions: RadioOption[];
}

export interface CustomerDisplayType {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface CustomerFilterValue {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface CustomerFilterType {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface SyncroMSPImportCustomerModel {
  Note: string;
  CustomerDisplayType: CustomerDisplayType;
  CustomerFilterValue: CustomerFilterValue;
  CustomerFilterType: CustomerFilterType;
  LoadCustomersURL: string;
  LoadCustomersPostDataStruct: string;
  DisplayCustomersURL: string;
  DisplayCustomersPostDataStruct: string;
  ImportCustomersURL: string;
  ImportCustomersPostDataStruct: string;
}

export interface DeviceForeignType {
  ForeignTypeID: string;
  ForeignType: string;
  Source: string;
  DeviceTypeID: any;
  DeviceTypeName: string;
  Action: string;
  Method: string;
  DeviceTypeUpdateURL: string;
  DeviceTypeUpdatePostDataStruct: string;
}

export interface DeviceType {
  DeviceTypeID: string;
  DeviceTypeCingular: string;
  Selected: boolean;
}

export interface Dropdown {
  DeviceTypes: DeviceType[];
}

export interface SyncroMSPDeviceTypeMappingModel {
  Title: string;
  DeviceForeignTypes: DeviceForeignType[];
  Dropdowns: Dropdown[];
}

export interface SyncroMSPImportDevicesSettingsModel {
  Title: string;
  KBTitle: string;
  KBURL: string;
  URL: string;
  SyncroDeleted: SyncSyncroMSPDeleted;
}

export interface Company {
  ForeignClientID: number;
  ClientName: string;
  Action: string;
  Method: string;
  ImportURL: string;
  ImportDataStruct: string;
  DevicesImported: boolean;
  Message: "",
  ProcessStatus: ""
}

export interface SyncroMSPMappedCompaniesModel {
  Title: string;
  Message: string;
  DeveloperNote: string;
  Count: number;
  Companies: Company[];
}

export interface SyncSyncroMSPDeleted {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: boolean;
  Note: string;
  Display: boolean;
}
