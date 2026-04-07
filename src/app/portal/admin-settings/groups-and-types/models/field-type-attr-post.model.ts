export interface FieldTypeAttrPostModel {
    ItemType: string;
    Data: FieldTypeAttrDataPostModel;
}

export interface FieldTypeAttrDataPostModel {
    AttributeType: string;
    ItemTypeID: number;
    FieldName: string;
    FieldTitle: string;
}