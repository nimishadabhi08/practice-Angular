import { PrimeOption } from '../../../../shared/models/prime-option.model';

export interface ReportCriteria {
  Success: boolean;
  Message: string;
  Title: string;
  CriteriaCategory: CriteriaCategory;
  CriteriaClassList: CriteriaClass[];
  CriteriaOperatorType: string;
  CriteriaOperator: string;
  CiteriaValue: CiteriaValue;
  ReportCiteriaFormula: CiteriaValue;
  Dropdowns: Dropdown[];
  ReportCriteria: ReportCriteriaItem[];
  ReportResultColumns: any[];
}

export interface ReportCriteriaItem {
  CriteriaAndOr: string;
  CriteriaCategory: string;
  CriteriaClass: string;
  CriteriaOperator: number | string;
  CriteriaOperatorType: string;
  CriteriaOrder: number;
  CriteriaValueStart: string | number;
  CriteriaValueEnd?: string;
  ReportCriteriaID: number;
  ReportID: number;
}

export interface CiteriaValue {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
  Maxlength?: number;
}

export interface CriteriaCategory {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface Option {
  RadioOptions: Operator[];
}

export interface Operator {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface CriteriaClass {
  Value: string;
  Text: string;
  Type: number | string;
  TypeName?: TypeName;
}

export enum TypeName {
  Bool = 'bool',
  Datetime = 'datetime',
  Number = 'number',
  Object = 'Object',
  String = 'string',
  Unknown = 'unknown',
  Password = 'password',
}

export interface Dropdown {
  StringOperators?: Operator[];
  ObjectOperators?: Operator[];
  BitOperators?: Operator[];
  NumberOperators?: Operator[];
  DateOperators?: Operator[];
  DateCriteriaIsValues?: Operator[];
  DateCriteriaWasValues?: Operator[];
  DateCriteriaCustomDurations?: Operator[];
  ExistOperators?: Operator[];
}

export interface ClassOption {
  label: string;
  value: string;
  typeName: TypeName;
  disabled: boolean;
}

export interface OperatorOption {
  controlId: number;
  options: PrimeOption[];
}

export interface ObjectOption {
  controlId: number;
  options: PrimeOption[];
}

export interface Country {
  CountryID: string;
  CountryName: string;
}
