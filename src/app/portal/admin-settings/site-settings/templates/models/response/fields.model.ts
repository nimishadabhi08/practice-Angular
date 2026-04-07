export interface FieldsModel {
    Title:    string;
    Count:    number;
    Note:     string;
    Sections: FieldSection[];
}

export interface FieldSection {
    SectionID:   number;
    SectionName: string;
    Fields:      Field[];
}

export interface Field {
    FieldID:                number | string;
    OrderNumber:            number | string;
    FieldIcon:              null | string;
    FieldName:              string;
    Description:            null | string;
    FieldType:              string;
    Required:               boolean | string;
    Options?:               string;
    Action?:                string;
    Method?:                string;
    EditURL?:               string;
    EditDataStruct?:        string;
    DeleteURL?:             string;
    ChangeOrderURL?:        string;
    ChangeOrderDataStruct?: string;
}
