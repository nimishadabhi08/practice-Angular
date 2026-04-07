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
  ForeignTypeID: number;
  ForeignType: string;
  Source: string;
  DeviceTypeID: string | number;
  DeviceTypeName: string;
  Note: string;
}
