export interface DeviceTypeMappingsModel {
  Title: string;
  MappingRules: MappingRule[];
  Dropdowns: Dropdown[];
}

export interface Dropdown {
  ForeignField?: FilterType[];
  FilterType?: FilterType[];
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

export interface MappingRule {
  MappingRuleID: number;
  ForeignType: string;
  ForeignField: string;
  FilterType: string;
  FilterValue: string;
  DeviceTypeID: number;
  DeviceTypeName: string;
}
