export interface AgreementSubTypesModel {
    Title:           string;
    Error:           string;
    Action:          Action;
    Method:          Method;
    PostURL:         PostURL;
    PostDataStruct:  string;
    Count:           number;
    AgreementTypeID: number;
    SubTypes:        SubType[];
    Dropdowns:       Dropdown[];
}

export enum Action {
    Submit = 'Submit',
}

export interface Dropdown {
    ObjectTypes: ObjectType[];
}

export interface ObjectType {
    AgreementTypeID: string;
    AgreementType:   string;
    Selected:        boolean;
}

export enum Method {
    Post = 'POST',
}

export enum PostURL {
    APIPortal4AdminSubmitGroupstypesRIDSaveObjectSubType = '/api/portal4/admin/submit/groupstypes/?rID=SaveObjectSubType',
}

export interface SubType {
    TypeID?:               string;
    Type?:                 string;
    SubTypeID?:            string;
    SubType?:              string;
    AgreementTypeID?:      number | null;
    AgreementType?:        null | string;
    AgreementSubTypeID?:   number;
    AgreementSubTypeName?: string;
    Action?:               Action;
    Method?:               Method;
    PostURL?:              PostURL;
    SaveDataStruct?:       string;
    DeleteURL?:            DeleteURL;
    SDeleteDataStruct?:    string;
}

export enum DeleteURL {
    APIPortal4AdminSubmitGroupstypesRIDDeleteObjectSubType = '/api/portal4/admin/submit/groupstypes/?rID=DeleteObjectSubType',
}
