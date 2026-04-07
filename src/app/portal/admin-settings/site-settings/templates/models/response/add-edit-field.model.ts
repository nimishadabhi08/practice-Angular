export interface AddEditFieldModel {
  Title: string;
  Note: string;
  FieldName: Description;
  Description: Description;
  Required: Description;
  Options: FieldOption[];
  Dropdowns: Dropdown[];
  Icons: AddEditFieldModelIcon[];
  Icon: string;
  Action: string;
  Method: string;
  SaveURL: string;
  SaveDataStruct: string;
  YesNoSections: string;
  PullDownSections: string;
  AllowHTML: Description;
  FilterObjects: any;
  IncludeTime: Description;
}

export interface FieldOption {
  Option: string;
  IsEdit?: boolean;
  OriginalOption?: string;
  default?: boolean;
  index?: number;
}

export interface Description {
  Type: string;
  Title: string;
  Name: string;
  Placeholder?: string;
  Display: boolean;
  Text: string;
  Note: string;
  Maxlength?: number;
  Value?: boolean;
}

export interface Dropdown {
  FieldTypes?: FieldType[];
  TemplateSections?: TemplateSection[];
  Icons?: DropdownIcon[];
}

export interface FieldType {
  FieldTypeID: string;
  FieldTypeName: string;
  Selected: boolean;
}

export interface DropdownIcon {
  IconID: string;
  IconName: string;
  Selected: boolean;
}

export interface TemplateSection {
  SectionID: string;
  SectionName: string;
  Selected: boolean;
}

export interface AddEditFieldModelIcon {
  Caption: string;
  Icons: Icon[];
}

export interface Icon {
  Value: string;
  Text: string;
}
