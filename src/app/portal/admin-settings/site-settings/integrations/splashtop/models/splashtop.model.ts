export interface SplashtopModel {
  Title: string;
  APIURL: SplashtopAPIURL;
  APIToken: Splashtop;
  Enable: Splashtop;
  DefaultDeviceType: SplashtopDefaultDeviceType;
  Tabs: Tab[];
  Status?: boolean;
  Message?: string;
}

export interface Tab {
  Title: string;
  URL: string;
}

export interface Splashtop {
  Type: string;
  Title: string;
  Name: string;
  Placeholder?: string;
  Display: boolean;
  Text: string;
  Note: string;
  Value?: boolean;
}

export interface SplashtopDefaultDeviceType {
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

export interface SplashtopAPIURL {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: OptionAPIURL[];
}


export interface OptionAPIURL {
  RadioOptions: RadioOptionAPIURL[];
}

export interface RadioOptionAPIURL {
  Text: string;
  Value: string;
  Selected: boolean;
}
