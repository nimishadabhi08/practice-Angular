export interface SideMenuItem {
  caption: string;
  icon: string;
  label: string;
  rID: string;
  searchPlaceHolder: string;
  searchType: string;
  showMenu?: boolean;
  subItems?: SubItem[];
  queryParams?: any;
  link?: string;
  classId?: string | number;
  url?: string;
  ClassID?: string | number;
  id?: string | number;
  fullUrl?: string;
}

export interface SubItem {
  caption: string;
  count: number;
  icon: string;
  label: string;
  link?: string;
  queryParams?: any;
  showMenu?: boolean;
  typeId?: string;
  url?: string;
  isMap?: boolean;
  listId?: string;
  classId?: string;
  CategoryId?: string | number;
  clientId?: string | number;
  subItems?: any[];
  countNew?: any;
  id?: string | number;
  ClassID?: string | number;
  fullUrl?: string;
  domain?: string;
}

export interface CRC {
  field: string;
  CRC: string;
}
