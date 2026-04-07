export interface SolarwindsSettingsModel {
  Title: string;
  Action: string;
  Method: string;
  SolarWindsEnable: SolarWinds;
  SolarWindsServer: SolarWindsServer;
  SolarWindsAPIKey: SolarWinds;
  SolarWindsDefaultServerType: SolarWindsDefaultType;
  SolarWindsDefaultWorkstationType: SolarWindsDefaultType;
  Tabs: Tab[];
  Status?: boolean;
  Message?: string;
}

export interface SolarWinds {
  Type: string;
  Title: string;
  Name: string;
  Placeholder?: string;
  Display: boolean;
  Text: string;
  Note: string;
  Value?: boolean;
}

export interface SolarWindsDefaultType {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: SolarWindsDefaultServerTypeOption[];
}

export interface SolarWindsDefaultServerTypeOption {
  RadioOptions: SolarWindsDefaultServerTypeOptionItem[];
}

export interface SolarWindsDefaultServerTypeOptionItem {
  DeviceTypeID: string;
  DeviceTypeCingular: string;
  Selected: boolean;
}

export interface SolarWindsServer {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: SolarWindsServerOption[];
}

export interface SolarWindsServerOption {
  RadioOptions: SolarWindsServerOptionItem[];
}

export interface SolarWindsServerOptionItem {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface SolarWindsDisableSiteSync {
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
  SolarWindsDisableSiteSync: SolarWindsDisableSiteSync;
}
