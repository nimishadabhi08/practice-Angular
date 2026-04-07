export interface IPAccessModel {
  Title: string;
  KBText: string;
  KBURL: string;
  Action: string;
  Method: string;
  AddIPRangeText: string;
  AddIPRangeURL: string;
  AddIPRangeDataStruct: string;
  EnableIPListText: string;
  EnableIPListURL: string;
  EnableIPListDataStruct: string;
  DisableIPListText: string;
  DisableIPListURL: string;
  DisableIPListDataStruct: string;
  DenialsOnlyText: string;
  DenialsOnlyURL: string;
  DenialsOnlyDataStruct: string;
  AllowOTPText: string;
  AllowOTPURL: string;
  AllowOTPDataStruct: string;
  DisallowOTPText: string;
  DisallowOTPURL: string;
  DisallowOTPDataStruct: string;
  AllowPAText: string;
  AllowPAURL: string;
  AllowPADataStruct: string;
  DisallowPAText: string;
  DisallowPAURL: string;
  DisallowPADataStruct: string;
  AllowGAuthText: string;
  AllowGAuthURL: string;
  AllowGAuthDataStruct: string;
  DisallowGAuthText: string;
  DisallowGAuthURL: string;
  DisallowGAuthDataStruct: string;
  Messages: Message[];
  TableTitle: string;
  Count: number;
  IPAccessTable: IPAccessTable[];
  Dropdowns: Dropdown[];
  EnabledDisabledStatus: EnabledDisabledStatus;
}

export interface EnabledDisabledStatus {
  IPAccess: number;
  ROTP: boolean;
  PAuth: boolean;
  GAuth: boolean;
}

export interface Dropdown {
  ApprovedDenied?: DropdownItem[];
  AccessDurations?: DropdownItem[];
}

export interface DropdownItem {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface IPAccessTable {
  AllowedIPID: number | string;
  StartingIP: string;
  EndingIP: string;
  Approver: string;
  ApprovalDate: string;
  Allowed: string;
  Expires: string;
  Notes: string;
  DeleteURL: string;
}

export interface Message {
  Message: string;
}
