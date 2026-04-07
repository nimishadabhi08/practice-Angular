import { FieldTypeAttrsField } from "./field-type-attrs.model";

export interface FieldTypeAttrChangeModel {
    Attribute: string;
    ItemTypeID: string;
    FieldName: string;
    FieldTitle: string;
    Value: boolean;
    ItemTypeName: string;
}