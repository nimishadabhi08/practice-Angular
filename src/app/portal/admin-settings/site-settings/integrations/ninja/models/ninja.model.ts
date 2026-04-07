export interface NinjaModel {
  Title: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  TestURL: string;
  TestPostDataStruct: string;
  NinjaEnable: Ninja;
  NinjaHost: Ninja;
  NinjaKey: Ninja;
  NinjaSecretKey: Ninja;
  Tabs: Tab[];
  Status?: boolean;
  Message?: string;
}

export interface Ninja {
  Type: string;
  Title: string;
  Name: string;
  Value?: boolean;
  Text: string;
  Note: string;
  Display: boolean;
  Placeholder?: string;
}

export interface Tab {
  Title: string;
  URL: string;
}

