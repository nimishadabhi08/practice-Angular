export interface WatchmanModel {
  Title: string;
  TestURL: string;
  WatchmanEnable: Watchman;
  WatchmanServer: Watchman;
  WatchmanAPIKey: Watchman;
  WatchmanDefaultDeviceType: WatchmanDefaultDeviceType;
  Tabs: Tab[];
  Status?: boolean;
  Message?: string
}

export interface WatchmanDisableSiteSync {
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
  WatchmanDisableSiteSync: WatchmanDisableSiteSync;
}

export interface Watchman {
  Type: string;
  Title: string;
  Name: string;
  Placeholder?: string;
  Display: boolean;
  Text: string;
  Note: string;
  Value?: boolean;
}

export interface WatchmanDefaultDeviceType {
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
