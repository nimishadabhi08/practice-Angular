export interface CompanyTypesModel {
    Title:          string;
    Error:          string;
    Action:         string;
    Method:         string;
    PostURL:        string;
    PostDataStruct: string;
    Count:          number;
    CompanyTypes:   CompanyType[];
}

export interface CompanyType {
    TypeID?:               string;
    Type?:                 string;
    ClientTypeID?:         number;
    ClientType?:           string;
    Action?:               string;
    Method?:               string;
    SaveURL?:              string;
    SaveDataStruct?:       string;
    DeletetURL?:           string;
    DeleteDataStruct?:     string;
    DeleteMoveDataStruct?: string;
}
