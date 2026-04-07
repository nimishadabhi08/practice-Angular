export interface ConfigurationTypeTabsModel {
    Title:              string;
    Object:             string;
    Error:              string;
    Count:              number;
    Action:             string;
    Method:             string;
    PostURL:            string;
    ConfigurationTypes: ConfigurationType[];
}

export interface ConfigurationType {
    TypeID: string;
    Type:   string;
    Tabs:   Tab[];
}

export interface Tab {
    TabName:         TabName;
    Checked?:        boolean;
    PostDataStruct?: string;
}

export enum TabName {
    Credentials = 'Credentials',
    Folders = 'Folders',
    Interaction = 'Interaction',
    NotesEditor = 'Notes - Editor',
    Relationships = 'Relationships',
}
