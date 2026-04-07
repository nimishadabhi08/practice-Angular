export interface Client {
  ClientID: string;
  ClientName: string;
  Selected: boolean;
}

export interface GlobalACLObjectType {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface ApplyTo {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface Dropdown {
  Clients: Client[];
  GlobalACLObjectTypes: GlobalACLObjectType[];
  ApplyTo: ApplyTo[];
}

export interface User {
  UserID: number;
  UserFullName: string;
}

export interface Group {
  GroupID: number;
  GroupName: string;
}

export interface ACLList {
  ClientID: number;
  ClientName: string;
  ACLID: number;
  UserID?: number;
  UserFullName: string;
  GroupID?: number;
  GroupName: string;
  SecurityName: string;
  ObjectType: string;
  ObjectTypeID: number;
  ObjectTypeName: string;
  Allow: boolean;
  ACLRulesID?: number;
}

export interface GlobalACLModel {
  Title: string;
  Note: string;
  NoteApplyTo: string;
  GetObjectTypesURL: string;
  ChangeGlobalACLURL: string;
  DeleteGlobalACLURL: string;
  AddGlobalACLURL: string;
  Action: string;
  Method: string;
  AddACLStruct: string;
  Dropdowns: Dropdown[];
  Users: User[];
  Groups: Group[];
  ACLList: ACLList[];
}
