export interface RuleModal {
  title: string;
  icon: string;
  Action: string;
  Method: string;
  SubmitURL: string;
  PostDataStruct: string;
  Name: Name;
  Description: Description;
  AddButtonText: string;
  RuleList: PasswordRule[];
  TimeZones: TimeZone;
  RuleTypes: RuleType;
}


export interface Name {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Maxlength: number;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface Description {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Maxlength: number;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface PasswordRule {
  RuleId: number;
  Name: string;
  Description: string;
  RuleType: string;
  RuleTypeID: number;
  TimeZoneID: number;
}

export interface RuleType {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface TimeZone {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: TimeZoneOpion[];
}

export interface TimeZoneOpion {
  RadioOptions: TimeZoneRadioOption[];

}
export interface Option {
  RadioOptions: RadioOption[];
}

export interface TimeZoneRadioOption {
  TimeZoneID: string;
  TimeZoneName: string;
}

export interface RadioOption {
  Value: string;
  Text: string;
  Selected: boolean;
}
