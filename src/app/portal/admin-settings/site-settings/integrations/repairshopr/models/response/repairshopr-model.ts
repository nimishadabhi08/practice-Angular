export interface RepairShoprModel {
  Title: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  TestURL: string;
  TestPostDataStruct: string;
  RepairShoprEnable: RepairShoprEnable;
  RepairShoprServer: RepairShoprServer;
  RepairShoprAPIKey: RepairShoprAPIKey;
  RepairShoprDefaultContactType: RepairShoprDefaultContactType;
  Tabs: Tab[];
}

export interface RepairShoprEnable {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface RepairShoprServer {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface RepairShoprAPIKey {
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

export interface RepairShoprDefaultContactType {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface RepairShoprStatus {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface Filter {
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
  RepairShoprStatus: RepairShoprStatus;
  Filter: Filter;
  ImportURL: string;
  ImportPostDataStruct: string;
  LoadURL: string;
  ListURL: string;
  ListPostDataStruct: string;
  TestPostDataStruct: string;
}

export interface RepairShoprImportCustomerModel {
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


export interface RepairShoprDeviceTypeMappingModel {
  Title: string;
  ForeignTypes: DeviceForeignType[];
  Dropdowns: Dropdown[];
}

export interface DeviceForeignType {
  ForeignTypeID: string;
  ForeignType: string;
  Source: string;
  DeviceTypeID: number;
  DeviceTypeName: string;
}

export interface DeviceType {
  DeviceTypeID: string;
  DeviceTypeCingular: string;
  Selected: boolean;
}

export interface Dropdown {
  DeviceTypes: DeviceType[];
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
