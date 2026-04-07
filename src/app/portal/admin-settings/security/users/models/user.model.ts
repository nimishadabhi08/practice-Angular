export interface UserModel {
  Title: string;
  Error: string;
  AutoUpdateLicense: boolean;
  UserLicensesTotal: number;
  UserLicensesUsed: number;
  Warning: string;
  Action: string;
  Method: string;
  SubmitURL: string;
  PostDataStruct: string;
  Tabs: Tab[];
}

export interface Tab {
  Title: string;
  Note?: string;
  Tile?: string;
  Contact?: Contact;
  FullName?: string;
  Username?: Username;
  Password?: ClearExistingPassword;
  ConfirmPassword?: ClearExistingPassword;
  ResetPassword?: ClearExistingPassword;
  ResetPasswordWarning?: string;
  ClearExistingPassword?: ClearExistingPassword;
  EnablePasswordExpiration?: EnablePasswordExpiration;
  Sections?: Section[];
  FrontEndValidation?: string;
  FrontEndValidationErrorText?: string;
  SecurityGroups?: SecurityGroup[];
  CustomEncryptionKey?: CustomEncryptionKey;
  //PasswordAccessRule: ClearExistingPassword;
}

export interface Contact {
  ContactID: number;
  Dropdowns: TabDropdown[];
  FullName: string;
  Title: string;
}

export interface TabDropdown {
  Contacts: any;
  //ContactsJson: any;
}

export interface ClearExistingPassword {
  Type: Type;
  Title: Title;
  Name: string;
  Value?: boolean;
  Text: string;
  Note: string;
  Display: boolean;
  Placeholder?: string;
  KBURL?: string;
  Disabled?: boolean;
}

export enum Title {
  ConfirmPassword = 'Confirm Password',
  Empty = '',
  NewPassword = 'New Password',
}

export enum Type {
  Checkbox = 'checkbox',
  Input = 'input',
}

export interface ContactItem {
  ContactID: string;
  Contact: string;
  Selected: boolean;
}

export interface EnablePasswordExpiration {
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
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface Section {
  Title: string;
  Disabled?: ClearExistingPassword;
  Action?: string;
  Method?: string;
  EnableDisableUsertURL?: string;
  PostDataStruct?: string;
  AccessLevel?: number;
  AccessLevelInt?: number;
  AccessLevelIntValue?: number;
  Dropdowns?: SectionDropdown[];
  Warning?: { [key: string]: string };
  Inventory?: ClearExistingPassword;
  Add?: ClearExistingPassword;
  Edit?: ClearExistingPassword;
  Delete?: ClearExistingPassword;
  Desktop?: ClearExistingPassword;
  PasswordAccess?: ClearExistingPassword;
  PasswordAdmin?: ClearExistingPassword;
  Directory?: ClearExistingPassword;
  Mobile?: ClearExistingPassword;
  AccessAdmin?: ClearExistingPassword;
  FormsAdmin?: ClearExistingPassword;
  DashboardAdmin?: ClearExistingPassword;
  UserDisableAccounts?: ClearExistingPassword;
  UserDisableAgreements?: ClearExistingPassword;
  UserDisableConfigItems?: ClearExistingPassword;
  UserDisableContacts?: ClearExistingPassword;
  UserDisableDevices?: ClearExistingPassword;
  UserDisableDocuments?: ClearExistingPassword;
  UserDisableKBs?: ClearExistingPassword;
  UserDisableSites?: ClearExistingPassword;
  UserDisableLists?: ClearExistingPassword;
  UserDisableWorkHistory?: ClearExistingPassword;
  UserDisableFileRepositories?: ClearExistingPassword;
  UserDisableForms?: ClearExistingPassword;
  PortalAuth?: Username;
  '2FA'?: ClearExistingPassword;
  ResetSecrurityQuestion?: Reset;
  AuthAnvil?: ClearExistingPassword;
  GAuthRequired?: Username;
  Radius?: ClearExistingPassword;
  ResetBackupPasswords?: Reset;
  DuoAuthSettings?: [];
  DuoAuthSettingID?: string;
  DuoAuthRequired?: Username;
  YubiKeyAuthSettings?: [];
  YubiKeyAuthSettingID?: string;
  YubiKeyAuthRequired?: Username;
}

export interface SectionDropdown {
  AccessLevels?: RadioOption[];
  AccessLevelInts?: RadioOption[];
  AccessLevelIntValues?: AccessLevelIntValuesItem[];
}

export interface AccessLevelIntValuesItem {
  Value: number;
  Dropdowns: AccessLevelIntValueDropdown[];
}

export interface AccessLevelIntValueDropdown {
  AccessLevelIntValues: FluffyAccessLevelIntValue[];
}

export interface FluffyAccessLevelIntValue {
  ListID?: string;
  ListName?: string;
  Selected: boolean;
  ClientID?: string;
  ClientName?: string;
  UserID?: string;
  User?: string;
  ForeignID?: string;
  ForeignName?: string;
}

export interface Username {
  Type: Type;
  Title: string;
  Name: string;
  Value?: boolean;
  Text: string;
  Note: string;
  Display: boolean;
  LinkText?: string;
  Action: string;
  Method: string;
  SubmitURL: string;
  PostDataStruct: string;
  KBURL?: string;
  Placeholder?: string;
  Maxlength?: number;
}

export interface Reset {
  Title: string;
  Display: boolean;
  Action: string;
  Method: string;
  SubmitURL: string;
  PostDataStruct: string;
}

export interface SecurityGroup {
  GroupID: string;
  GroupName: string;
  Selected: boolean;
}

export interface CustomEncryptionKey {
  Type: Type;
  Title: string;
  Name: string;
  Value?: boolean;
  Text: string;
  Note: string;
  Display: boolean;
  LinkText?: string;
  Action: string;
  Method: string;
  SubmitURL: string;
  PostDataStruct: string;
  KBURL?: string;
  Placeholder?: string;
  Maxlength?: number;
}
