import { Tab } from '../../../../shared/models/tab.model';

export interface MySettingsModel {
  UserID: number;
  DateTimeFormat: string;
  TimeZoneID: number;
  DisplayPasswordChangesAlertOptions: boolean;
  PasswordChangesAlert: DisplayItemBoldInLists;
  DisplayPasswordAccessAlertOptions: boolean;
  DisplayPasswordAccessAlert: boolean;
  PasswordAccessAlert: DisplayItemBoldInLists;
  Permissions: DisplayItemBoldInLists[];
  DisplayItemBoldInLists: DisplayItemBoldInLists;
  DisplayGenerateDesktopAppPassword: boolean;
  Password: string;
  SecurityQuestionDescription: string;
  DisplaySecurityQuestionAnswer: boolean;
  SecurityQuestion: string;
  SecurityAnswer: string;
  DisplayGoogleAuthenticatorTest: boolean;
  GoogleAuthenticatorDescription: string;
  DisplayRSSFeedOptions: boolean;
  RSSFeeds: RSSFeed[];
  EmailAlert: EmailAlert;
  IndividualObjectNotifications: IndividualObjectNotification[];
  SupportDescription: string;
  SupportKeys: SupportKey[];
  Tabs: Tab[];
  Dropdowns: Dropdown[];
  DisplayRSSFeeds: boolean;
  ChromeExtensionDescription: string;
  ChromeExtenstionKeys: ChromeExtenstionKey[];
  ConnectwiseExtenstionKeys: ConnectwiseExtenstionKey[];
  DefaultFileOpenOption: string;
  DefaultLanguage: string;
  StaticLeftMenu: RadioModel;
}

export interface IndividualObjectNotification {
  Title:         string;
  Count:         number;
  Notifications: NotificationItem[];
}

export interface NotificationItem {
  NotifyID:         number;
  Contact:          string;
  Company:          string;
  CompanyURL:       string;
  Frequency:        string;
  ItemName:         string;
}

export interface SupportKey {
  Active: boolean;
  DateActivated: string;
  LogCount: number;
  SupportKey: string;
  TicketID: string;
  TicketNumber: string;
}

export interface ChromeExtenstionKey {
  Active: boolean;
  DateActivated: string;
  LastConnected: string;
  IP: string;
  ChromeID: string;
  Name?: string;
  user_agent?: string;
}

export interface DisplayItemBoldInLists {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Note: string;
  Display: boolean;
  Options?: Option[];
  Text?: string;
}

export interface Option {
  RadioOptions: RadioOption[];
}

export interface RadioOption {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface Dropdown {
  DateFormats?: DateFormat[];
  TimeZones?: TimeZone[];
  NotifyFrequencies?: NotifyFrequency[];
  PhoneCountryIDs?: Country[];
}

export interface Country {
  CountryName: string;
  CountryID: string;
  Selected: boolean;
}

export interface DateFormat {
  DateTimeFormatID: string;
  DateTimeFormatName: string;
  Selected: boolean;
}

export interface NotifyFrequency {
  FrequencyValue: string;
  FrequencyText: string;
  Selected: boolean;
}

export interface TimeZone {
  TimeZoneID: string;
  TimeZoneName: string;
  Selected: boolean;
}

export interface EmailAlert {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean | string;
  Note: string;
  Display: boolean;
  Options: Option[];
  EmailAlertFrequency: string;
}

export interface RSSFeed {
  Title: string;
  Name: string;
  Active: boolean;
  RSSFeedURL: string;
  Description: string;
}

export interface RadioModel {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Note: string;
  Display: boolean;
  Options?: Option[];
  Text?: string;
}

export interface ConnectwiseExtenstionKey {
  Active: boolean;
  DateActivated: string;
  LastConnected: string;
  IP: string;
  OS: string;
  Version?: string;
  CWCONTROLID: string;
  Name?: string;
  user_agent?: string;
}
