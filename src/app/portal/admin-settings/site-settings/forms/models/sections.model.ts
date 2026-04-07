export interface SectionsModel {
  ItemType?: string;
  ItemID?: number;
  Count?: number;
  Status?: string;
  Error?: string;
  SectionList?: Section[];
  Dropdowns?: Dropdown[];
}

export interface Dropdown {
  OrderNumbers: OrderNumber[];
}

export interface OrderNumber {
  NumID: string;
  NumName: string;
  Selected: boolean;
}

export interface Section {
  SectionID: string;
  FormID: string;
  SectionName: string;
  Description: string;
  OrderNumber: string;
}
