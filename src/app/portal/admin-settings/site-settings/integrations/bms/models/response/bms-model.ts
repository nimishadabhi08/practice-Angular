import { PrimeOption } from '../../../../../../../shared/models/prime-option.model';

export interface BMSModel {
  Title: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  TestURL: string;
  TestPostDataStruct: string;
  BMSEnable: BMSEnable;
  BMSServer: BMSServer;
  BMSUsername: BMSUsername;
  BMSPassword: BMSPassword;
  BMSCompany: BMSCompany;
  BMSDefaultDeviceType: BMSDefaultDeviceType;
  BMSDefaultContactType: BMSDefaultContactType;
  Tabs: Tab[];
}

export interface BMSEnable {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface BMSServer {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface BMSUsername {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface BMSPassword {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface BMSCompany {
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

export interface RadioOption2 {
  ContactType: string;
  ContactTypeID: string;
  Selected: boolean;
}

export interface Option {
  RadioOptions: RadioOption[];
}

export interface BMSDefaultContactTypeOption {
  RadioOptions: BMSDefaultContactTypeRadioOption[];
}

export interface BMSDefaultDeviceType {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface BMSDefaultContactTypeRadioOption {
  ContactTypeID: string;
  ContactType: string;
  Selected: boolean;
}

export interface BMSDefaultContactType {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: BMSDefaultContactTypeOption[];
}

export interface Tab {
  Title: string;
  URL: string;
  ImportURL: string;
  TestPostDataStruct: string;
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

export interface BMSDeviceTypeMappingModel {
  Title: string;
  Action: string;
  Method: string;
  AddURL: string;
  AddDataStruct: string;
  MappingRules: MappingRule[];
  Dropdowns: Dropdown[];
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

export interface BMSSiteMappingsModel {
  Title: string;
  ForeignSites: ForeignSite[];
  CompanyOnChange: string;
  Dropdowns: Dropdown[];
  Sites: Site[];
}

export interface SiteOption {
  ForeignSiteID: string;
  options: PrimeOption[];
}

export interface Site {
  ClientID: number | string;
  SiteID: number | string;
  SiteName: string;
  ForeignSiteName: string;
  FacilityID: number | string;
}
