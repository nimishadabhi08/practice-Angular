import { FieldAttribute, FieldAttributesModel } from "../../../models/field-attrs.model"

export interface DocumentFieldAttributesModel {
    Title: string;
    Description: string;
    Error: string;
    FieldOptions: DocumentTypeFields[];
}

export interface DocumentTypeFields {
    Title: string;
    Description: string;
    DocumentTypeRequiredFields?: FieldAttribute[];
}

/**
 * Converts from a specific to a more general field attribute model.
 * 
 * @param fieldAttrs - is the specific field attribute model
 * @returns a general version of the field attribute model
 */
export const getGeneralFieldAttrs = (fieldAttrs: DocumentFieldAttributesModel) => {
    if (!fieldAttrs) {
        return null;
    }

    const generalFieldAttrs: FieldAttributesModel = {
        ...fieldAttrs,
        FieldOptions: fieldAttrs.FieldOptions.map(t => ({
            Title: t.Title,
            Description: t.Description,
            Fields: t.DocumentTypeRequiredFields && t.DocumentTypeRequiredFields.slice(1).map(f => ({
                TypeID: f.TypeID,
                Type: f.Type,
                RequiredFields: f.Requiredfields || f.RequiredFields,
                HiddenFields: f.Hiddenfields || f.HiddenFields,
                RequiredTitles: f.RequiredTitles,
                HiddenTitles: f.HiddenTitles,
                EditURL: f.EditURL,
            }))
        }))
    };

    return generalFieldAttrs;
}
