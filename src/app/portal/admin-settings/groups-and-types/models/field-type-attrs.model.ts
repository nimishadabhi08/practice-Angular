export interface FieldTypeAttributesModel {
    Title: string;
    Description: string;
    Error: string;
    Fields: FieldTypeAttrsField[];
    TypeID?: string;
}

export interface FieldTypeAttrsField {
    FieldTitle: string;
    FieldName: string;
    Required: boolean;
    Hidden: boolean;
    Action?: string;
    Method?: string;
    PostURL?: string;
    PostDataStruct?: string;
    TypeID?: string;
}