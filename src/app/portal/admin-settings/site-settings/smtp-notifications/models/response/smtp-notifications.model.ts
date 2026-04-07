export interface SMTPNotificationsModel {
  Title: string;
  Action: string;
  Method: string;
  SubmitURL: string;
  PostDataStruct: string;
  Tabs: Tab[];
  EmailNotifications: any[];
  AllObjectNotifications: any[];
  IndividualObjectNotifications: IndividualObjectNotification[];
  AllCompanyStatuses: AllCompanyStatuses[];
}

export interface AllCompanyStatuses {
  Status: string;
}

export interface IndividualObjectNotification {
  Title: string;
  Count: number;
  Notifications: Notification[];
}

export interface Notification {
  NotifyID: number;
  Contact: Contact;
  Company: null;
  CompanyURL: CompanyURL;
  Frequency: FrequencyEnum;
  ItemName: null;
  DeleteURL: string;
}

export enum CompanyURL {
  APIPortal4ViewRIDObjectItemTypeCompanyItemID = '/api/portal4/view/?rID=Object&ItemType=Company&ItemID=',
}

export enum Contact {
  JirkaSemrad = 'Jirka Semrad',
}

export enum FrequencyEnum {
  DailyNotification = 'Daily Notification',
}

export interface Tab {
  Title: string;
  SMTPEnable?: CertificatesRecipient;
  SMTPEnableKBURL?: string;
  DomainNotSetWarning?: string;
  DomainSetupURL?: string;
  SMTPUseSSL?: CertificatesRecipient;
  SMTPUseTLS?: CertificatesRecipient;
  SMTPAuthenticate?: CertificatesRecipient;
  SMTPServer?: CertificatesRecipient;
  SMTPPort?: CertificatesRecipient;
  SMTPSendUsername?: CertificatesRecipient;
  SMTPSendPassword?: CertificatesRecipient;
  ExpirationsEmail?: CertificatesRecipient;
  SMTPFrom?: CertificatesRecipient;
  TestEmail?: CertificatesRecipient;
  Action?: string;
  Method?: string;
  TestSMTPURL?: string;
  TestSMTPDataStruct?: string;
  TestSMTPDeveloperNote?: string;
  LoginFailureRecipient?: CertificatesRecipient;
  LoginFailureFrequency?: Frequency;
  LoginSuccessRecipient?: CertificatesRecipient;
  LoginSuccessFrequency?: Frequency;
  ExpiringDevices?: CertificatesRecipient;
  ExpiringDeviceFrequency?: string;
  ExpiringTopRightFrequencyTitle?: string;
  ExpiringTopRightFrequency?: string;
  ExpiringAgreements?: CertificatesRecipient;
  ExpiringAgreementFrequency?: string;
  ExpiringAccounts?: CertificatesRecipient;
  ExpiringAccountFrequency?: string;
  ExpiringKBs?: CertificatesRecipient;
  ExpiringKBFrequency?: string;
  ExpiringConfigObjects?: CertificatesRecipient;
  ExpiringDocuments?: CertificatesRecipient;
  ExpiringConfigObjectFrequency?: string;
  ExpiringDocumentFrequency?: string;
  ExpiringIndividualNotifications?: CertificatesRecipient;
  ExpiringGroupNotifications?: CertificatesRecipient;
  Dropdowns?: Dropdown[];
  EmailRecipient?: CertificatesRecipient;
  Frequency?: Frequency;
  DNSRecipient?: CertificatesRecipient;
  CertificatesRecipient?: CertificatesRecipient;
  InactiveCompanyStatus?: CertificatesRecipient;
  SMTPAuthSettingID?: SettingID;
}

export interface CertificatesRecipient {
  Type: Type;
  Title: string;
  Name: string;
  Placeholder?: Placeholder;
  Display: boolean;
  Text: string;
  Note: string;
  Maxlength?: number;
  Value?: boolean;
}

export enum Placeholder {
  DemoSiportalCOM = 'enter an email address...',
  EmailAddressLocalEmail2AddressLocal = 'email@address.local,email2@address.local',
  Empty = '',
  SiportalAsdasd = 'siportal@asdasd',
}

export enum Type {
  Checkbox = 'checkbox',
  Input = 'input',
  Textarea = 'textarea',
}

export interface Dropdown {
  ExpiringFrequencies: ExpiringFrequency[];
}

export interface ExpiringFrequency {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface Frequency {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface SettingID {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface Option {
  RadioOptions: RadioOption[];
}

export interface RadioOption {
  FrequencyValue: string;
  FrequencyText: string;
  Selected: boolean;
  AuthSettingID: string;
  Server: string;
}
