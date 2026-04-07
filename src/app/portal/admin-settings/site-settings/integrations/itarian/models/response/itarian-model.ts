import { PrimeOption } from '../../../../../../../shared/models/prime-option.model';

export interface ItarianModel {
  Title: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  TestURL: string;
  TestPostDataStruct: string;
  ItarianEnable: ItarianEnable;
  ItarianServer: ItarianServerOption;
  ItarianUsername: ItarianUsername;
  ItarianPassword: ItarianPassword;
  ItarianDefaultDeviceType: ItarianDefaultDeviceType;
  Tabs: Tab[];
}

export interface ItarianServerOption {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: ServerOption[];
}

export interface ItarianEnable {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface ItarianServer {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface ItarianUsername {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface ItarianPassword {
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

export interface ServerRadioOption {
  Text: string;
  Value: string;
}

export interface ServerOption {
  RadioOptions: ServerRadioOption[];
}

export interface ItarianDefaultDeviceType {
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
}


export interface ForeignType {
  ForeignTypeID: string;
  ForeignType: string;
  Source: string;
  DeviceTypeID: number;
  DeviceTypeName: string;
  DHCP: any;
  Action: string;
  Method: string;
  UpdateURL: string;
  DeviceTypePostDataStruct: string;
  DHCPPostDataStruct: string;
}

export interface DeviceType {
  DeviceTypeID: string;
  DeviceTypeCingular: string;
  Selected: boolean;
}

export interface Dropdown {
  DeviceTypes: DeviceType[];
}

export interface ForeignSite {
  ForeignClientID: number;
  ForeignClientName: string;
  ForeignSiteID: number;
  ForeignSiteName: string;
  Source: string;
  MappedClientID: any;
  MappedClientName: string;
  MappedSiteID: any;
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

export interface ItarianSiteMappingsModel {
  Title: string;
  ForeignSites: ForeignSite[];
  CompanyOnChange: string;
  Dropdowns: Dropdown[];
  Sites: Site[];
}

export interface SiteOption {
  ForeignClientID: string;
  options: PrimeOption[];
}

export interface Site {
  ClientID: number | string;
  SiteID: number | string;
  SiteName: string;
  ForeignSiteName: string;
  FacilityID: number | string;
}

export interface MappingRule {
  MappingRuleID: number;
  ForeignType: string;
  ForeignField: string;
  FilterType: string;
  FilterValue: string;
  DeviceTypeID: number;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdateDataStruct: string;
  DeleteURL: string;
  DeleteDataStruct: string;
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

export interface ItarianDeviceTypeMappingModel {
  Title: string;
  Action: string;
  Method: string;
  AddURL: string;
  AddDataStruct: string;
  MappingRules: MappingRule[];
  Dropdowns: Dropdown[];
}

