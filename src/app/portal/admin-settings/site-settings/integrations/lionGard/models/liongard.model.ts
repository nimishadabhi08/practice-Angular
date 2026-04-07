export interface LiongardModel {
  Title: string;
  APIURL: LiongardAPIACESS;
  AccessKey: LiongardAPIACESS;
  Enable: Liongard;
  DefaultDeviceType: LiongardDefaultDeviceType;
  Secret: LiongardAPIACESS;
  Tabs: Tab[];
  Status?: boolean;
  Message?: string;
}

export interface Tab {
  Title: string;
  URL: string;
}

export interface Liongard {
  Type: string;
  Title: string;
  Name: string;
  Placeholder?: string;
  Display: boolean;
  Text: string;
  Note: string;
  Value?: boolean;
}

export interface LiongardDefaultDeviceType {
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

export interface LiongardAPIACESS {

  CheckUserButtonText: string;
  Disabled: boolean;
  Display: boolean;
  Maxlength: string;
  Name: string;
  Note: string;
  Placeholder: string;
  Readonly: boolean;
  Text: string;
  Title: string;
  Type: string;
}


export interface OptionAPIURL {
  RadioOptions: RadioOptionAPIURL[];
}

export interface RadioOptionAPIURL {
  Text: string;
  Value: string;
  Selected: boolean;
}



