import { Tab } from '../../../../../../shared/models/tab.model';

export interface AccountTypesModel {
    Title:          string;
    Error:          string;
    Action:         string;
    Method:         string;
    PostURL:        string;
    PostDataStruct: string;
    Tabs:           Tab[];
    Count:          number;
    AccountTypes:   AccountType[];
    Dropdowns:      Dropdown[];
}

export interface AccountType {
    TypeID?:        string;
    Type?:          string;
    Description:    null | string;
    ClassID:        number | string;
    ClassName:      string;
    AccountTypeID?: number;
    AccountType?:   string;
}

export interface Dropdown {
    ObjectTypeIcons?:   ObjectTypeIcon[];
    ObjectTypeClasses?: ObjectTypeClass[];
}

export interface ObjectTypeClass {
    ClassID:  string;
    Name:     string;
    Selected: boolean;
}

export interface ObjectTypeIcon {
    Value:    string;
    Text:     string;
    Selected: boolean;
}
