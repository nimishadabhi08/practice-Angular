export interface ClausesModel {
  Action: string;
  Method: string;
  SubmitURL: string;
  PostDataStruct: string;
  ClauseList: ClauseItem[];
  Users: User[];
  Groups: Group[];
  ClauseType: ActionType;
  NumberOfPasswordAccess: NumberOfPasswordAccess;
  NumberOfCompanyAccess: NumberOfCompanyAccess;
  ActionType: ActionType;
  UserType: ActionType;
  AccessBefore: AccessBefore;
  AccessAfter: AccessAfter;
  WithInHours: WithInHours;
  Description: Description;
  NotificationEmail: NotificationEmail
  ObjectCategory: ActionType;
}

export interface User {
  UserID: number | string;
  UserFullName: string;
}

export interface Group {
  GroupID: number | string;
  GroupName: string;
}

export interface ClauseItem {
  RuleClauseId: number;
  RuleId: number;
  NumberOfPasswordAccess: string;
  NumberOfCompanyAccess: string;
  ActionType: string;
  AccessBefore: string;
  AccessAfter: string;
  SubmitDate: string;
  SubmitTime: string;
  SubmitBy: string;
  GroupID: string;
  UserID: string;
  ContactName: string;
  GroupName: string;
  ItemType: string;
  ClauseType: string;
  WithInHours: string | number;
  ClauseTypeID: number;
  ActionTypeID: number;
  Description: string;
  NotificationEmail: string;
  UserTypeID: number;
  CriteriaAndOr: string;
  ObjectID: number;
  ObjectCategory: string;
  ObjectName: string;
}

export interface NumberOfPasswordAccess {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Maxlength: number;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface NumberOfCompanyAccess {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Maxlength: number;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface AccessBefore {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Maxlength: number;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface WithInHours {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Maxlength: number;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface Description {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Maxlength: number;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface NotificationEmail {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Maxlength: number;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface AccessAfter {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Maxlength: number;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface ActionType {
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
