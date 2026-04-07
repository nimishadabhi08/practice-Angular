export interface AgreementTypeClassModel {
    Title:                string;
    Description:          string;
    IconSearchURL:        string;
    Error:                string;
    Action:               string;
    Method:               string;
    PostURL:              string;
    PostDataStruct:       string;
    Count:                number;
    AgreementTypeClasses: AgreementTypeClass[];
    Dropdowns:            Dropdown[];
}

export interface AgreementTypeClass {
    ClassID:           number | string;
    Name:              string;
    Description:       string;
    Icon:              string;
    Action?:           string;
    Method?:           string;
    SaveURL?:          string;
    SaveDataStruct?:   string;
    DeletetURL?:       string;
    DeleteDataStruct?: string;
}

export interface Dropdown {
    ObjectTypeIcons: ObjectTypeIcon[];
}

export interface ObjectTypeIcon {
    Value:    string;
    Text:     string;
    Selected: boolean;
}
