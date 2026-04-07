export interface SectionsModel {
    Title:         string;
    Note:          string;
    TemplateID:    number;
    SectionName:   Description;
    Description:   Description;
    Count:         number;
    Action:        string;
    Method:        string;
    AddtURL:       string;
    AddDataStruct: string;
    Sections:      Section[];
}

export interface Description {
    Type:        string;
    Title:       string;
    Name:        string;
    Placeholder: string;
    Display:     boolean;
    Text:        string;
    Note:        string;
}

export interface Section {
    SectionID:              number | string;
    OrderNumber:            number | string;
    SectionName:            string;
    Description:            string;
    Action?:                string;
    Method?:                string;
    EditURL?:               string;
    EditDataStruct?:        string;
    DeleteURL?:             string;
    ChangeOrderURL?:        string;
    ChangeOrderDataStruct?: string;
}
