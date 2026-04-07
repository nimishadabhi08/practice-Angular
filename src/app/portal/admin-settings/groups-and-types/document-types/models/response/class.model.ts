export interface DocumentTypeClassModel {
    Title:               string;
    Description:         string;
    IconSearchURL:       string;
    Error:               string;
    Action:              string;
    Method:              string;
    PostURL:             string;
    PostDataStruct:      string;
    Count:               number;
    DocumentTypeClasses: DocumentTypeClass[];
    Dropdowns:           Dropdown[];
}

export interface DocumentTypeClass {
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
