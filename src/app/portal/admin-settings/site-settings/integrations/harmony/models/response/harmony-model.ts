export interface HarmonyModel {
  Title: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  TestURL: string;
  TestPostDataStruct: string;
  HarmonyEnable: HarmonyEnable;
  HarmonyServer: HarmonyServer;
  HarmonyAPIKey: HarmonyAPIKey;
  HarmonyDefaultContactType: any;
  HarmonyClientCreate: HarmonyClientCreate;
  HarmonyUpdateCompanyName: HarmonyUpdateCompanyName;
  HarmonyUpdateCompanySites: HarmonyUpdateCompanySites;
  Tabs: Tab[];
}

export interface HarmonyEnable {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface HarmonyClientCreate {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface HarmonyServer {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface HarmonyAPIKey {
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

export interface HarmonyDefaultContactType {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface HarmonyUpdateCompanyName {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface HarmonyUpdateCompanySites {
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

export interface HarmonyImportCustomerModel {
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

export interface HarmonyDeviceTypeMappingModel {
  Title: string;
  DeviceForeignTypes: DeviceForeignType[];
  Dropdowns: Dropdown[];
}

export interface HarmonyImportDevicesSettingsModel {
  Title: string;
  KBTitle: string;
  KBURL: string;
  URL: string;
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

export interface HarmonyMappedCompaniesModel {
  Title: string;
  Message: string;
  DeveloperNote: string;
  Count: number;
  Companies: Company[];
}

export interface HarmonyDeviceFieldMappingModel {
  Title: string;
  MappingDeviceFields: MappingDeviceFields[];
  Dropdowns: DropdownDeviceFields[];
}

export interface MappingDeviceFields {
  ForeignFieldName: string;
  ForeignType: string;
  ItemType: string;
  MappingDeviceFieldID: number;
  MappingField: string;
}

export interface DropdownDeviceFields {
  DeviceFields: DeviceFields[];
}

export interface DeviceFields {
  Selected: boolean;
  Text: string;
  Value: string;
}
