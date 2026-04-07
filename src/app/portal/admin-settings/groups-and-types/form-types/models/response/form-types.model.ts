export interface FormTypesModel {
    Title:          string;
    Error:          string;
    Action:         string;
    Method:         string;
    PostURL:        string;
    PostDataStruct: string;
    Count:          number;
    FormTypes:      FormType[];
}

export interface FormType {
    TypeID?:               string;
    Type?:                 string;
    Description:           null | string;
    FormTypeID?:           number;
    FormType?:             string;
    Action?:               string;
    Method?:               string;
    SaveURL?:              string;
    SaveDataStruct?:       string;
    DeletetURL?:           string;
    DeleteDataStruct?:     string;
    DeleteMoveDataStruct?: string;
}
