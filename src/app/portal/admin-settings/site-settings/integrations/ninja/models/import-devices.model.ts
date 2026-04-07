export interface ImportDevicesModel {
  Title: string;
  NinjaAltURL: NinjaAltURL;
  SyncNinjaDeleted: SyncNinjaDeleted;
  NinjaDisableSiteSync: SyncNinjaDeleted;
  ToggleDeviceSyncDeletion: string;
  ToggleDeviceSyncDataStruct: string;
  Status?: boolean;
  Message?: string;
}

export interface NinjaAltURL {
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

export interface SyncNinjaDeleted {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: boolean;
  Note: string;
  Display: boolean;
}
