export interface SiteOptionsModel {
  Title: string;
  Action: string;
  Method: string;
  SubmitURL: string;
  PostDataStruct: string;
  DisablePortalSettings: DisablePortalSettings;
  GlobalDisableAccessSettings: AdditionalOptionsToDisable;
  AdditionalOptionsToDisable: AdditionalOptionsToDisable;
  OptionsToEnable: AdditionalOptionsToDisable;
  AllowPublicObjects: AdditionalOptionsToDisable;
  PublicGlobalPassword: PublicGlobalPassword;
  RequestTimeOut: Companies;
  GoogleKey: Companies;
  ExternalUpdatingKey: Companies;
  ImportTypeServer: Companies;
  ImportTypePC: Companies;
  Companies: Companies;
  FroalaOptions: Companies;
  SiteDateFormatDescription: string;
  Dropdowns: Dropdown[];
  UIVersion: UIVersion;
  ForceUIVersion: UIVersion;
  MainContacts: MainContact[];
  TestingEnabled: Checkbox;
  TestingEndDate: Input;
  TestingURL: Input;
  Tabs: any[];
  UnIndexFileCount: Number;
}

export interface MainContact {
  ID: Number;
  Name: string;
  FormName: string;
  Icon: string;
  DisplayOrder: Number;
  FullSecurityAccess: boolean;
  IsDefaultContact: boolean;
  IsDefaultEngineer: boolean;
  IsDefaultManager: boolean;
  IsItGroup: boolean;
  SendEmail: boolean;
  ShowUsersOnly: boolean;
  HideContactType: boolean;
  ContactTypeAccessUsers: string;

}
export interface UIVersion {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Display: boolean;
  Options: Options[];
}

export interface PublicGlobalPassword {
  Display: boolean;
  Maxlength: number;
  Name: string;
  Note: string;
  Placeholder: string;
  Text: string;
  Title: string;
  Type: string;
}


export interface AdditionalOptionsToDisable {
  Title: string;
  Options: Companies[];
}

export interface Companies {
  Type: Type;
  Title: string;
  Name: string;
  Value?: boolean | string;
  Text: string;
  Note: string;
  Display: boolean;
  Placeholder?: string;
}

export enum Type {
  Checkbox = 'checkbox',
  Input = 'input',
  Textarea = 'textarea',
}

export interface DisablePortalSettings {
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

export interface Options {
  RadioOptions: RadioOption[];
}

export interface RadioOption {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface Dropdown {
  SiteTimeZones?: ETimeZone[];
  DatabaseTimeZones?: ETimeZone[];
  SiteDateFormats?: SiteDateFormat[];
  SitePhoneCountryIDs?: Country[];
  ShareEmailLanguages?: RadioOption[];
}

export interface Country {
  CountryName: string;
  CountryID: string;
  Selected: boolean;
}

export interface ETimeZone {
  TimeZoneID: string;
  TimeZoneName: string;
  Selected: boolean;
}

export interface SiteDateFormat {
  DateTimeFormatID: string;
  DateTimeFormatName: string;
  Selected: boolean;
}

export interface Checkbox {
  Type: 'checkbox';
  Title: string;
  Name: string;
  Value: any;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface Input {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}
