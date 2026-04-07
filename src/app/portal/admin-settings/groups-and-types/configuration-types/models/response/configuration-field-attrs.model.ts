import { FieldAttribute, FieldAttributesModel } from "../../../models/field-attrs.model"

export interface ConfigurationFieldAttributesModel {
    Title: string;
    Description: string;
    Error: string;
    FieldOptions: ConfigurationTypeFields[];
}

export interface ConfigurationTypeFields {
    Title: string;
    Description: string;
    ConfigurationTypeRequiredFields?: FieldAttribute[];
}

/**
 * Converts from a specific to a more general field attribute model.
 * 
 * @param fieldAttrs - is the specific field attribute model
 * @returns a general version of the field attribute model
 */
export const getGeneralFieldAttrs = (fieldAttrs: ConfigurationFieldAttributesModel) => {
    if (!fieldAttrs) {
        return null;
    }

    const generalFieldAttrs: FieldAttributesModel = {
        ...fieldAttrs,
        FieldOptions: fieldAttrs.FieldOptions.map(t => ({
            Title: t.Title,
            Description: t.Description,
            Fields: t.ConfigurationTypeRequiredFields && t.ConfigurationTypeRequiredFields.slice(1).map(f => ({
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
