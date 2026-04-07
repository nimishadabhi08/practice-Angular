export interface AccountTypeClassModel {
    Title:              string;
    Description:        string;
    IconSearchURL:      string;
    Error:              string;
    Action:             string;
    Method:             string;
    PostURL:            string;
    PostDataStruct:     string;
    Count:              number;
    AccountTypeClasses: TypeClass[];
    Dropdowns:          Dropdown[];
}

export interface TypeClass {
    ClassID:     number | string;
    Name:        string;
    Description: string;
  Icon: string;
  ListAllInLeftMenuByDefault?: boolean;
}

export interface Dropdown {
    ObjectTypeIcons: ObjectTypeIcon[];
}

export interface ObjectTypeIcon {
    Value:    string;
    Text:     string;
    Selected: boolean;
}
