export interface DeviceTypeMappingsModel {
  Title: string;
  Note: string;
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
  DHCP: string;
  DeveloperNote: string;
}
