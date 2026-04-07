export interface FieldAttributesModel {
    Title: string;
    Description: string;
    Error: string;
    FieldOptions: Fields[];
}

export interface Fields {
    Title: string;
    Description: string;
    Fields?: FieldAttribute[];
}

export interface FieldAttribute {
    TypeID: number;
    Type: string;
    Requiredfields?: string;
    RequiredFields?: string;
    RequiredTitles?: string;
    Hiddenfields?: string;
    HiddenFields?: string;
    HiddenTitles?: string;
    EditURL?: string;
}