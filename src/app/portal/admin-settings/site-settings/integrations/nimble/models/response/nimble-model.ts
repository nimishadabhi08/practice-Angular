export interface NimbleModel {
  Title: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  TestURL: string;
  TestPostDataStruct: string;
  NimbleEnable: NimbleEnable;
  NimbleToken: NimbleToken;
  NimbleDefaultContactType: NimbleDefaultContactType;
  NimbleSyncSocialMediaURL: NimbleSyncSocialMediaURL;
  Tabs: Tab[];
}

export interface NimbleEnable {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface NimbleToken {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface NimbleDefaultContactTypeOption {
  RadioOptions: NimbleDefaultContactTypeRadioOption[];
}

export interface NimbleDefaultContactTypeRadioOption {
  ContactTypeID: string;
  ContactType: string;
  Selected: boolean;
}

export interface NimbleDefaultContactType {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: NimbleDefaultContactTypeOption[];
}


export interface NimbleSyncSocialMediaURLOption {
  RadioOptions: NimbleSyncSocialMediaURLRadioOption[];
}

export interface NimbleSyncSocialMediaURLRadioOption {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface NimbleSyncSocialMediaURL {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: NimbleSyncSocialMediaURLOption[];
}

export interface Tab {
  Title: string;
  URL: string;
  ImportURL: string;
  TestPostDataStruct: string;
}
