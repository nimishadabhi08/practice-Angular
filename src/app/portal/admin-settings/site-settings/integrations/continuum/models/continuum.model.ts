export interface ContinuumModel {
  Title: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  TestURL: string;
  TestPostDataStruct: string;
  ContinuumEnable: Continuum;
  ContinuumKey: Continuum;
  ContinuumDeleteDevice: Continuum;
  Tabs: Tab[];
  Status?: boolean;
  Message?: string;
}

export interface Continuum {
  Type: string;
  Title: string;
  Name: string;
  Value?: boolean;
  Text: string;
  Note: string;
  Display: boolean;
  Placeholder?: string;
}

export interface ContinuumDisableSiteSync {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface Tab {
  Title: string;
  URL?: string;
  Action?: string;
  Method?: string;
  ImportURL?: string;
  TestPostDataStruct?: string;
  ContinuumDisableSiteSync:ContinuumDisableSiteSync;
}

