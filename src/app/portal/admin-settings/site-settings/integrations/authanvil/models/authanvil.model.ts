export interface AuthAnvilModel {
  Title: string;
  AuthAnvilEnable: AuthAnvil;
  KBTitle: string;
  KBURL: string;
  AuthAnvilWeb: AuthAnvil;
  AuthAnvilSiteID: AuthAnvil;
  AuthAnvilTestHeader: string;
  AuthAnvilTestSubHeader: string;
  AuthAnvilUser: AuthAnvil;
  AuthAnvilPIN: AuthAnvil;
  AuthAnvilPasscode: AuthAnvil;
  Status?: boolean;
  Message?: string;
}

export interface AuthAnvil {
  Type: string;
  Title: string;
  Name: string;
  Value?: boolean;
  Text: string;
  Note: string;
  Display: boolean;
  Placeholder?: string;
  Maxlength?: number;
}