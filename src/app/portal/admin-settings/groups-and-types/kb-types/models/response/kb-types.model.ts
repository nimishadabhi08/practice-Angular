import { Tab } from '../../../../../../shared/models/tab.model';

export interface KBTypesModel {
    Title:          string;
    Error:          string;
    Action:         Action;
    Method:         Method;
    PostURL:        URL;
    PostDataStruct: string;
    Tabs:           Tab[];
    Count:          number;
    KBTypes:        KBType[];
    Dropdowns:      Dropdown[];
}

export enum Action {
    Submit = 'Submit',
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

export interface KBType {
    TypeID?:               string;
    Type?:                 string;
    Description:           null | string;
    ClassID:               number | string;
    ClassName:             ClassName;
    KBCategoryID?:         number;
    KBCategoryName?:       string;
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
    Empty = '',
    KBClass = 'KBClass',
    TestKBClass = 'Test KB Class',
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
