export interface VsaModel {
  Title: string;
  Action: string;
  Method: string;
  VSAEnable: Vsa;
  VSAAPIUrl: Vsa;
  VSAUserName: Vsa;
  VSAPassword: Vsa;
  VSADefaultDeviceType: VSADefaultDeviceType;
  Tabs: Tab[];
  Status?: boolean;
  Message?: string;
}


export interface VSADisableSiteSync {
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
  DescriptionLink?: string;
  VSADisableSiteSync:VSADisableSiteSync;
}

export interface Vsa {
  Type: string;
  Title: string;
  Name: string;
  Placeholder?: string;
  Display: boolean;
  Text: string;
  Note: string;
  Value?: boolean;
}

export interface VSADefaultDeviceType {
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
  DeviceTypeID: string;
  DeviceTypeCingular: string;
  Selected: boolean;
}
