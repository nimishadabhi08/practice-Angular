export interface DeviceTypeMappingsModel {
  Title: string;
  ForeignTypes: ForeignType[];
  Dropdowns: Dropdown[];
}

export interface Dropdown {
  DeviceTypes?: DeviceType[];
}

export interface DeviceType {
  DeviceTypeID: string;
  DeviceTypeCingular: string;
  Selected: boolean;
}

export interface FilterType {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface ForeignType {
  DeviceTypeID: string;
  DeviceTypeName: string;
  ForeignType: string;
  ForeignTypeID: string;
  Source: string;
  DHCP: string;
}
