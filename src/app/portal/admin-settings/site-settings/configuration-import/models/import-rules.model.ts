export interface ImportRulesModel {
  Action: string;
  Method: string;
  RuleList: ImportRule[];
  RuleName: RuleName;
  RuleType: Import;
  Import: Import;
  Company: Company;
  ItemType: ItemType;  
}

export interface Company {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: CompanyOption[];
}

export interface CompanyOption {
  RadioOptions: CompanyItem[];
}

export interface CompanyItem {
  ClientID: string;
  ClientName: string;
  Selected: boolean;
}

export interface Import {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: ImportOption[];
}

export interface ImportOption {
  RadioOptions: FluffyRadioOption[];
}

export interface FluffyRadioOption {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface ItemType {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: ItemTypeOption[];
}

export interface ItemTypeOption {
  RadioOptions: ItemTypeItem[];
}

export interface ItemTypeItem {
  ItemType: string;
  ItemTypeName: string;
  Selected: boolean;
}

export interface ImportRule {
  Name: string;
  Company: null;
  RuleType: string;
  Import: string;
  ItemType: string;
  Item: null | string;
  ImportRuleID: number;
}

export interface RuleName {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Maxlength: number;
  Display: boolean;
  Text: string;
  Note: string;
}
