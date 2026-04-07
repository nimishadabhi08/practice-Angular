export interface FieldsModel {
  ItemType: string;
  ItemID:   number;
  Count:    number;
  Success:  boolean;
  Message:  string;
  Sections: FieldSection[];
}

export interface FieldSection {
  SectionID:   string;
  SectionName: string;
  Fields:      Field[];
  Dropdowns:   Dropdown[];
}

export interface Dropdown {
  OrderNumbers: OrderNumber[];
}

export interface OrderNumber {
  NumID:    string;
  NumName:  string;
  Selected: boolean;
}

export interface Field {
  FieldID:       string;
  Name:          string;
  Description:   string;
  FieldType:     string;
  FieldTypeName: string;
  Icon:          string;
  Required:      boolean;
  Options:       string;
  OrderNumber:   string;
}
