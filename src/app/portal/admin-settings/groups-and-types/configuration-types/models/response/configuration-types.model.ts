import { Tab } from '../../../../../../shared/models/tab.model';

export interface ConfigurationTypesModel {
    Title:              string;
    Error:              string;
    Action:             Action;
    Method:             Method;
    PostURL:            URL;
    PostDataStruct:     string;
    Tabs:               Tab[];
    Count:              number;
    ConfigurationTypes: ConfigurationType[];
    Dropdowns:          Dropdown[];
}

export enum Action {
    Submit = 'Submit',
}

export interface ConfigurationType {
    TypeID?:               string;
    Type?:                 string;
    Description:           null | string;
    Icon?:                 string;
    ClassID:               number | string;
    ClassName:             ClassName;
    ConfigObjectTypeID?:   number;
    citName?:              string;
    img?:                  string;
    Action?:               Action;
    Method?:               Method;
    SaveURL?:              URL;
    SaveDataStruct?:       string;
    DeletetURL?:           DeletetURL;
    DeleteDataStruct?:     string;
    DeleteMoveDataStruct?: string;
}

export enum ClassName {
    ClassName = 'Class Name',
    ConfigClass = 'ConfigClass',
    Empty = '',
}

export enum DeletetURL {
    APIPortal4AdminDeleteRIDDeleteObjectType = '/api/portal4/admin/delete/?rID=DeleteObjectType',
}

export enum Method {
    Post = 'POST',
}

export enum URL {
    APIPortal4AdminSubmitGroupstypesRIDSaveObjectType = '/api/portal4/admin/submit/groupstypes/?rID=SaveObjectType',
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
