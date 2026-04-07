export interface TemplatesModel {
    name:        string;
    icon:        string;
    description: string;
    dataGrid:    DataGrid[];
}

export interface DataGrid {
    TemplateID:   number;
    TemplateName: string;
    Description:  null | string;
}
