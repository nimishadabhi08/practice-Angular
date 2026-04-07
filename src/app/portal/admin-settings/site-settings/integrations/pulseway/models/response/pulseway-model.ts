import { PrimeOption } from '../../../../../../../shared/models/prime-option.model';

export interface PulsewayEnable {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface PulsewayServer {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface PulsewayUsername {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface PulsewayPassword {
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

export interface PulsewayDefaultDeviceType {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface Tab {
  Title: string;
  URL: string;
  ImportURL: string;
  TestPostDataStruct: string;
  PulsewayDisableSiteSync: PulsewayDisableSiteSync;
  PulsewayCustomFields: PulsewayCustomFields;
}

export interface PulsewayModel {
  Title: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  TestURL: string;
  TestPostDataStruct: string;
  PulsewayEnable: PulsewayEnable;
  PulsewayServer: PulsewayServer;
  PulsewayUsername: PulsewayUsername;
  PulsewayPassword: PulsewayPassword;
  PulsewayDefaultDeviceType: PulsewayDefaultDeviceType;
  Tabs: Tab[];
}
export interface PulsewayDisableSiteSync {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}
export interface ForeignSite {
  ForeignClientID: string;
  ForeignClientName: string;
  ForeignSiteID: string;
  ForeignSiteName: string;
  Source: string;
  MappedClientID: any;
  MappedClientName: string;
  MappedSiteID: any;
  MappedSiteName: string;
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

export interface PulsewaySiteMappingsModel {
  Title: string;
  ForeignSites: ForeignSite[];
  Dropdowns: Dropdown[];
  Sites: Site[];
}

export interface SiteOption {
  ForeignSiteID: string;
  options: PrimeOption[];
}



export interface MappingRule {
  MappingRuleID: number;
  ForeignType: string;
  ForeignField: string;
  FilterType: string;
  FilterValue: string;
  DeviceTypeID: number;
}

export interface ForeignField {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface FilterType {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface DeviceType {
  DeviceTypeID: string;
  DeviceTypeCingular: string;
  Selected: boolean;
}

export interface Dropdown {
  ForeignField: ForeignField[];
  FilterType: FilterType[];
  DeviceTypes: DeviceType[];
}

export interface PulsewayDeviceTypeMappingsModel {
  Title: string;
  MappingRules: MappingRule[];
  Dropdowns: Dropdown[];
}
export interface PulsewayCustomFields {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}
