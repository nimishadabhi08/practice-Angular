export interface ClausesModel {
  Action: string;
  Method: string;
  ClauseList: ClauseItem[];
  Type: ClauseValueType;
  Condition: ClauseValueType;
  ClauseValueType: ClauseValueType;
  Required: ClauseValueType;
  ClauseValue: ClauseValue;
  AddButtonText: string;
}

export interface ClauseItem {
  ClauseID: number;
  Type: string;
  Condition: string;
  Value: string;
  Required: string;
}

export interface ClauseValue {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Maxlength: number;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface ClauseValueType {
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
