export interface MassRenameInfo {
  Title: string;
  Note: string;
  ItemType: Attribute;
  Attribute: Attribute;
  OldValue: Value;
  NewValue: Value;
  Dropdowns: Dropdown[];
  Tabs: any[];
  ImportTypeServer: ImportTypeServer;
  ImportTypePC: ImportTypeServer;
  Companies: ImportTypeServer;
}

export enum Type {
  Checkbox = 'checkbox',
  Input = 'input',
  Textarea = 'textarea',
}

export interface Attribute {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface ImportTypeServer {
  Type: Type;
  Title: string;
  Name: string;
  Value?: boolean | string;
  Text: string;
  Note: string;
  Display: boolean;
  Placeholder?: string;
}

export interface Option {
  RadioOptions: AgreementAttribute[];
}

export interface AgreementAttribute {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface Dropdown {
  AgreementAttributes?: AgreementAttribute[];
  DeviceAttributes?: AgreementAttribute[];
}

export interface Value {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export enum AttributeEnum {
  Vendor = 'Vendor',
  Manufacturer = 'Make',
  OS = 'OS'
}
