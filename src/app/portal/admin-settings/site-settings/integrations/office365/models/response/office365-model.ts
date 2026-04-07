export interface Office365Model {
  Title: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  AddAuthSettingURL: string;
  AddAuthSettingPostDataStruct: string;
  Office365DefaultDomainAgreementType: Office365DefaultDomainAgreementType;
  Office365DefaultContactType: Office365DefaultContactType;
  Office365DefaultAccountType: Office365DefaultAccountType;
  Office365DefaultLicenseAgreementType: Office365DefaultDomainAgreementType;
  Office365DefaultLicenseVendor: Office365DefaultLicenseVendor;
  Office365DefaultDeviceType: Office365DefaultDeviceType;
  Office365TenancyName: Office365TenancyName;
  RefreshAuthSettingURL: string;
  Office365TenancyList: Office365TenancyList[];
  Tabs: Tab[];
}

export interface Office365TenancyList {
  Tenancy: string;
  AuthSettingID: string;
  Action: string;
  Method: string;
  AuthSettingsDeleteURL: string;
  AuthSettingsDeletetDataStruct: string;
  AuthSettingsDetailURL: string;
  AuthSettingsTestURL: string;
  AuthSettingsTestDataStruct: string;
}

export interface DomainAgreementRadioOption {
  AgreementTypeID: string;
  AgreementType: string;
  Selected: boolean;
}

export interface DomainAgreementOption {
  RadioOptions: DomainAgreementRadioOption[];
}

export interface Office365DefaultDomainAgreementType {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: DomainAgreementOption[];
}

export interface DeviceTypeOption {
  RadioOptions: DeviceTypeRadioOption[];
}

export interface DeviceTypeRadioOption {
  DeviceTypeID: string;
  DeviceTypeCingular: string;
  Selected: boolean;
}

export interface LicenseVendorRadioOption {
  VendorID: string;
  Vendor: string
}

export interface LicenseVendorOption {
  RadioOptions: LicenseVendorRadioOption[];
}

export interface Office365DefaultLicenseVendor {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: LicenseVendorOption[];
}

export interface Office365DefaultDeviceType{
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: DeviceTypeOption[];
}


export interface ContactRadioOption {
  ContactTypeID: string;
  ContactType: string;
  Selected: boolean;
}

export interface ContactOption {
  RadioOptions: ContactRadioOption[];
}

export interface AccountTypeRadioOption {
  AccountTypeID: string;
  AccountType: string;
  Selected: boolean;
}

export interface AccountTypeOption {
  RadioOptions: AccountTypeRadioOption[];
}

export interface Office365DefaultContactType {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: ContactOption[];
}

export interface Office365DefaultAccountType {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: AccountTypeOption[];
}

export interface Office365TenancyName {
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
}


export interface Server {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface DirectoryID {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface AppID {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface KeyValue {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface RadioOption {
  ClientID: string;
  ClientName: string;
  Selected: boolean;
}

export interface Option {
  RadioOptions: RadioOption[];
}

export interface ClientID {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface ImportUsers {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface ImportDomains {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface ImportLicenses {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface ImportAdminLinks {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface AuthSettingDetailModel {
  Title: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  Server: Server;
  DirectoryID: DirectoryID;
  AppID: AppID;
  KeyValue: KeyValue;
  ClientID: ClientID;
  ImportUsers: ImportUsers;
  ImportDomains: ImportDomains;
  ImportAdminLinks: ImportAdminLinks;
  ImportLicenses: ImportLicenses;
  ImportDevices: ImportLicenses;
  ImportNonLicenseUsers: ImportLicenses;
  PortalRotate: ImportLicenses,
  PortalRotatePasswordPolicy: string,
  AuthSettingID: string,
  PortalRotateConfiguration : any
}

export interface Office365Editor {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface Office365ServerRadioOptions {
  ServerID: string;
  Server: string;
  Selected: boolean;
}

export interface Office365ServerOption {
  RadioOptions: Office365ServerRadioOptions[];
}

export interface Office365EditorServer {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Office365ServerOption[];
}

export interface Office365EditorModel {
  Title: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  Office365Editor: Office365Editor;
  Office365EditorServer: Office365EditorServer;
}

export interface Username {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface SmtpDetailModel {
  Title: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  Server: Server;
  DirectoryID: DirectoryID;
  AppID: AppID;
  KeyValue: KeyValue;
  Username: Username;
 
}
