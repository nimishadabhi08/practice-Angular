
export interface LogsModel {
  Description: string;
  Title: string;
  Tabs: Tab[];
}

export interface Tab {
  Title: string;
  Note: string;
  StartDate?: ClearDate;
  FinishDate?: ClearDate;
  Users?: Users;
  IPAddress?: ClearDate;
  ClearDate?: ClearDate;
  Companies?: Companies;
  ObjectType?: ObjectTypes;
  ObjectTitle?: ObjectTitle;
  LoginLogoutType?: LoginLogoutTypes;
  DistinctPassword?: DistinctPassword;
  HostName: HostName;
  HostType: HostTypes;
}

export interface HostName {
  Display: boolean;
  Name: string;
  Note: string;
  Placeholder: string;
  Text: string;
  Title: string;
  Type: string;
}

export interface DistinctPassword {
  Display: boolean;
  Name: string;
  Note: string;
  Text: string;
  Title: string;
  Type: string;
  Value: boolean;
}

export interface ObjectTitle {
  Display: boolean;
  Name: string;
  Note: string;
  Placeholder: string;
  Text: string;
  Title: string;
  Type: string;
}

export interface ClearDate {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface Users {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface Companies {
  Display: boolean;
  Name: string;
  Note: string;
  Title: string;
  Type: string;
  Value: number;
  Options: CompanyOption[];
}

export interface ObjectTypes {
  Display: boolean;
  Name: string;
  Note: string;
  Title: string;
  Type: string;
  Value: number;
  Options: ObjectTypeOption[];
}

export interface LoginLogoutTypes {
  Display: boolean;
  Name: string;
  Note: string;
  Title: string;
  Type: string;
  Value: number;
  Options: LoginLogoutTypeOption[];
}

export interface HostTypes {
  Display: boolean;
  Name: string;
  Note: string;
  Title: string;
  Type: string;
  Value: number;
  Options: HostTypeOption[];
}

export interface CompanyOption {
  RadioOptions: CompanyRadioOption[];
}

export interface ObjectTypeOption {
  RadioOptions: ObjectTypeRadioOption[];
}

export interface LoginLogoutTypeOption {
  RadioOptions: LoginLogoutTypeRadioOption[];
}

export interface HostTypeOption {
  RadioOptions: HostTypeRadioOption[];
}

export interface Option {
  RadioOptions: RadioOption[];
}

export interface RadioOption {
  UserID: string;
  UserFullName: string;
  User: string;
  Selected: boolean;
}

export interface CompanyRadioOption {
  ClientID: string;
  ClientName: string;
  Selected: boolean;
}

export interface ObjectTypeRadioOption {
  Selected: boolean;
  Text: string;
  Value: string;
}

export interface LoginLogoutTypeRadioOption {
  Selected: boolean;
  Text: string;
  Value: string;
}

export interface HostTypeRadioOption {
  Selected: boolean;
  Text: string;
  Value: string;
}
