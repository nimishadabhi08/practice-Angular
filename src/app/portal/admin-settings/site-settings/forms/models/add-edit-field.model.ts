export interface AddEditFieldModel {
  ItemType: string;
  ItemID: number;
  SectionID: number;
  FieldID: number;
  Name: string;
  Description: string;
  FieldType: string;
  Icon: any;
  Required: boolean;
  Options: any;
  Dropdowns: Dropdown[];
  Icons: Icon[];
  YesNoSections: any;
  PullDownSections: any;
  AllowHTML: any;
  FilterObjects: boolean;
  portalObject: boolean;
  Objects: any[];
  HideSectionsIfNoValueSelected: boolean;
  IncludeTime: boolean;
}

export interface Dropdown {
  FormSections?: FormSection[];
  FieldTypes?: FieldType[];
}

export interface FieldType {
  FieldTypeID: string;
  FieldTypeName: string;
  Selected: boolean;
}

export interface FormSection {
  SectionID: string;
  SectionName: string;
  Selected: boolean;
}

export interface Icon {
  Caption: string;
  Icons: IconItem[];
}

export interface IconItem {
  Value: string;
  Text: string;
}

