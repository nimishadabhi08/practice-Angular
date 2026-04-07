export interface AgreementTypeTabsModel {
    Title:          string;
    Object:         string;
    Error:          string;
    Count:          number;
    Action:         string;
    Method:         string;
    PostURL:        string;
    AgreementTypes: AgreementType[];
}

export interface AgreementType {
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
