import { PrimeOption } from '../../../../../../../shared/models/prime-option.model';

export interface CWEnable {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface CWWeb {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface CWCompany {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface CWUser {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Maxlength: number;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface CWPassword {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Maxlength: number;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface CWAuthPublicKey {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Maxlength: number;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface CWAuthPrivateKey {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Maxlength: number;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface Tab {
  Title: string;
  URL: string;
  Display: boolean;
}

export interface ConnectWiseModel {
  Title: string;
  CWEnable: CWEnable;
  KBText: string;
  KBURL: string;
  CWWeb: CWWeb;
  CWCompany: CWCompany;
  CWUser: CWUser;
  CWPassword: CWPassword;
  TestCWIntegratorText: string;
  CWAuthPublicKey: CWAuthPublicKey;
  CWAuthPrivateKey: CWAuthPrivateKey;
  TestCWKeysText: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  TestCWIntegratorURL: string;
  TestCWIntegratorPostDataStruct: string;
  TestCWKeysURL: string;
  TestCWKeysPostDataStruct: string;
  Tabs: Tab[];
}

export interface CWCompanyURL {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Readonly: boolean;
  Text: string;
  Note: string;
}

export interface CWConfigurationURL {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Readonly: boolean;
  Text: string;
  Note: string;
}

export interface CWContactURL {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Readonly: boolean;
  Text: string;
  Note: string;
}

export interface CWAgreementURL {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Readonly: boolean;
  Text: string;
  Note: string;
}

export interface ConnectwiseCallbackAPIURLsModel {
  Title: string;
  SettingsText: string;
  SettingsURL: string;
  CWCompanyURL: CWCompanyURL;
  CWConfigurationURL: CWConfigurationURL;
  CWContactURL: CWContactURL;
  CWAgreementURL: CWAgreementURL;
}

export interface CWOverwrite {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface CWOverwriteMode {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}


export interface ConnectWiseOneWaySyncModel {
  Title: string;
  Header: string;
  CWOverwrite: CWOverwrite;
  CWOverwriteMode: CWOverwriteMode;
  CWCheckBeforeEdit: CWOverwrite;
  ResyncButtonText: string;
  ResyncButtonTitle: string;
  UpdateURL: string;
  UpdateOverwritePostDataStruct: string;
  UpdateOverwriteModePostDataStruct: string;
  ResyncCompaniesURL: string;
}

export interface CWTwoWaySync {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface CW2WayPushEmpty {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface CWDefaultActiveStatus {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface CWDefaultInActiveStatus {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface ConnectWiseTwoWaySyncModel {
  Title: string;
  CWTwoWaySync: CWTwoWaySync;
  CW2WayPushEmpty: CW2WayPushEmpty;
  CWDefaultActiveStatus: CWDefaultActiveStatus;
  CWDefaultInActiveStatus: CWDefaultInActiveStatus;
  UpdateURL: string;
  UpdateTwoWaySyncPostDataStruct: string;
  UpdateActiveStatusPostDataStruct: string;
  UpdateInActiveStatusPostDataStruct: string;
}

export interface CWContactTypeRadioOption {
  ContactTypeID: string;
  ContactType: string;
  Selected: boolean;
}

export interface CWContactTypeOption {
  RadioOptions: CWContactTypeRadioOption[];
}

export interface CWContactTypeID {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: CWContactTypeOption[];
}

export interface CWDoNotSyncDisabledContacts {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface CommunicationType {
  TypeValue: string;
  TypeText: string;
  CWTypeValue: string;
  ComMappingUpdateURL: string;
  UpdateComMappingPostDataStruct: string;
  DeveloperNote: string;
}

export interface CWTComype {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface Dropdown {
  CWTComypes: CWTComype[];
}

export interface ContactOptionsModel {
  Title: string;
  CWContactTypeID: CWContactTypeID;
  CWDoNotSyncDisabledContacts: CWDoNotSyncDisabledContacts;
  UpdateURL: string;
  UpdateTwoWaySyncPostDataStruct: string;
  UpdateActiveStatusPostDataStruct: string;
  RestAuthWarning: string;
  MappingHeader: string;
  MappingNote: string;
  CommunicationTypes: CommunicationType[];
  AutoMap: string;
  AutoMapDisplay: boolean;
  ComAutoMappingURL: string;
  ComAutoMappingPostDataStruct: string;
  Dropdowns: Dropdown[];
}

export interface CWSyncConfigurations {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface CWDoNotSyncConfigurationSite {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface RadioOption {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface RadioOptionCustomerDisplayType {
  Value: string;
  text: string;
  Selected: boolean;
}

export interface Option {
  RadioOptions: RadioOption[];
}

export interface OptionCustomerDisplayType {
  RadioOptions: RadioOptionCustomerDisplayType[];
}

export interface CWDoNotSyncDisabledConfigurations {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface CWUpdateFriendlyDeviceName {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface ConfigurationType {
  ConfigurationType: string;
  ObjectType: string;
  Type: string;
  DHCP: string;
  ForeignTypeID: string;
  ForeignTypeName: string;
  Source: string;
  ObjectTypeID: string;
  ObjectTypeName: string;
  DHCPDisplay?: boolean;
  Action: string;
  Method: string;
  DeviceTypeMapUpdateURL: string;
  DeviceTypeMapPostDataStruct: string;
}

export interface ObjectType {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface OnOff {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface MappingDropdown {
  ObjectTypes: ObjectType[];
  OnOff: OnOff[];
}

export interface MappingDeviceType {
  DeviceTypeID: string;
  DeviceTypeCingular: string;
}

export interface MappingConfigurationType {
  ConfigObjectTypeID: string;
  citName: string;
}

export interface MappingAgreementType {
  AgreementTypeID: string;
  AgreementType: string;
}

export interface ConfigurationMappingsModel {
  Title: string;
  CWSyncConfigurations: CWSyncConfigurations;
  CWDoNotSyncConfigurationSite: CWDoNotSyncConfigurationSite
  CWDoNotSyncDisabledConfigurations: CWDoNotSyncDisabledConfigurations;
  CWUpdateFriendlyDeviceName: CWUpdateFriendlyDeviceName;
  MappingHeader: string;
  MappingNote: string;
  MappingError: string;
  UpdateURL: string;
  CWDoNotSyncDisabledConfigurationsPostDataStruct: string;
  CWDoNotSyncDisabledContactsPostDataStruct: string;
  CWUpdateFriendlyDeviceNamePostDataStruct: string;
  ConfigurationTypes: ConfigurationType[];
  MappingDropdowns: MappingDropdown[];
  MappingDeviceTypes: MappingDeviceType[];
  MappingConfigurationTypes: MappingConfigurationType[];
  MappingAgreementTypes: MappingAgreementType[];
}

export interface CWAgreementsSync {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface AgreementOptionsModel {
  Title: string;
  CWAgreementsSync: CWAgreementsSync;
  CWAgreementsSyncExpired: CWAgreementsSync;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  ImportURL: string;
  ImportPostDataStruct: string;
}


export interface CWSitesInactiveSync {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface CWSitesDeletedSync {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface SiteOptionsModel {
  Title: string;
  CWSitesInactiveSync: CWSitesInactiveSync;
  CWSitesDeletedSync: CWSitesDeletedSync;
  UpdateURL: string;
  CWSitesInactiveSyncPostDataStruct: string;
  CWSitesDeletedSyncPostDataStruct: string;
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


export interface CompanyTypeFilter {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface CompanyType {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}


export interface CompanyStatusFilter {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface CompanyStatus {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface CompanyNameFilter {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface CompanyName {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface TeriitoryFilter {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface Teriitory {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface DisplayCompaniesModel {
  Title: string;
  Success: boolean;
  Message: string;
  Response: string;
  Note: string;
  CustomerDisplayType: CustomerDisplayType;
  CompanyTypeFilter: CompanyTypeFilter;
  CompanyType: CompanyType;
  CompanyStatusFilter: CompanyStatusFilter;
  CompanyStatus: CompanyStatus;
  CompanyNameFilter: CompanyNameFilter;
  CompanyName: CompanyName;
  TeriitoryFilter: TeriitoryFilter;
  Teriitory: Teriitory;
  DisplayCompaniesURL: string;
  DisplayCustomersDeveloperNote: string;
  ImportCompanyURL: string;
  ImportCompanyPostDataStruct: string;
  ImportCompanyDeveloperNote: string;
  Companies: any[];
}


export interface ConfigurationMappingOptions {
  ForeignTypeID: string;
  options: PrimeOption[];
}

export interface Company {
  ForeignClientID: number;
  ClientName: string;
  ResyncCompanyURL: string;
  ProcessStatus: string;
  Error: string;
  Count: number;
  ProgressTitle: string;
  Available: number;
}

export interface ResyncCompanyListModel {
  Count: number;
  DeveloperNote: string;
  Companies: Company[];
}

export interface ResyncCompany {
  id: string;
  name: string;
  type: string;
  caption: string;
  clientId: number;
  ResyncCompanyItemsURL: string;
  ResyncCompanyItemsPostDataStruct: string;
}

export interface Contact {
  id: number;
  name: string;
  type: string;
  caption: string;
  clientId: number;
  ResyncCompanyItemsURL: string;
  ResyncCompanyItemsPostDataStruct: string;
}

export interface Agreement {
  id: number;
  name: string;
  type: string;
  caption: string;
  clientId: number;
  ResyncCompanyItemsURL: string;
  ResyncCompanyItemsPostDataStruct: string;
}

export interface Site {
  id: number;
  name: string;
  type: string;
  caption: string;
  clientId: number;
  ResyncCompanyItemsURL: string;
  ResyncCompanyItemsPostDataStruct: string;
}

export interface Configuration {
  id: number;
  name: string;
  type: string;
  caption: string;
  clientId: number;
  ResyncCompanyItemsURL: string;
  ResyncCompanyItemsPostDataStruct: string;
}

export interface ResyncCompanyItemModel {
  Success: boolean;
  Message: string;
  Company: ResyncCompany[];
  Contacts: Contact[];
  Agreements: Agreement[];
  Sites: Site[];
  Configurations: Configuration[];
}
export interface CKBTypeID {
  Display: boolean;
  Name: string;
  Note: string;
  Options: CWKBTypeOption[];
  Type: string;
  Title: string;
  Value: string;
}
export interface CWKBsSync {
  Display: boolean;
  Name: string;
  Note: string;
  Text: string;
  Type: string;
  Title: string;
  Value: boolean;
}

export interface KBOptionsModel {
  CWKBCategoryID: CKBTypeID;
  CWKBSubCategoryID: string;
  CWKBSubCategoryIDOptions?: string;
  CWKBSubCategoryIDTitle?: string;
  CWKBsSync: CWKBsSync;
  Title: string;
  UpdateURL: string;
}
export interface CWKBTypeOption {
  RadioOptions: CWKBTypeRadioOption[];
}

export interface CWKBTypeRadioOption {
  KBCategoryID: string;
  KBCategoryName: string;
  Selected: boolean;
}
export interface CWKBSubTypeRadioOption {
  KBSubCategoryID: string;
  KBSubCategoryName: string;
  Selected: boolean;
}

