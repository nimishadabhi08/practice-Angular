export interface RadiusEnable {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface RadiusPrimaryAuth {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface RadiusServer {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface RadiusServer2 {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface RadiusPreSharedKey {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface RadiusUser {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface RadiusPasscode {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Maxlength: number;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface RadiusModel {
  Title: string;
  RadiusEnable: RadiusEnable;
  KBTitle: string;
  KBURL: string;
  RadiusPrimaryAuth: RadiusPrimaryAuth;
  RadiusServer: RadiusServer;
  RadiusServer2: RadiusServer2;
  RadiusPreSharedKey: RadiusPreSharedKey;
  TestHeader: string;
  TestNote: string;
  RadiusUser: RadiusUser;
  RadiusPasscode: RadiusPasscode;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  TestURL: string;
  TestPostDataStruct: string;
}
