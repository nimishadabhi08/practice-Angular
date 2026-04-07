export interface DeviceTypeMappingsModel {
  Title: string;
  ForeignTypes: ForeignType[];
  Dropdowns: Dropdown[];
  Status?: boolean;
  Message?: string;
}

export interface Dropdown {
  DeviceTypes: DeviceType[];
}

export interface DeviceType {
  DeviceTypeID: string;
  DeviceTypeCingular: string;
  Selected: boolean;
}

export interface ForeignType {
  ForeignTypeID: string;
  ForeignType: string;
  Source: string;
  DeviceTypeID: number | string;
  DeviceTypeName: string;
  DHCP: any;
  Action: string;
  Method: string;
  UpdateURL: string;
  DeviceTypePostDataStruct: string;
  DHCPPostDataStruct: string;
}
