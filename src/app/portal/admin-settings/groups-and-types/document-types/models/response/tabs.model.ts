export interface DocumentTypeTabsModel {
    Title:         string;
    Object:        string;
    Error:         string;
    Count:         number;
    Action:        string;
    Method:        string;
    PostURL:       string;
    DocumentTypes: DocumentType[];
}

export interface DocumentType {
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
    DocumentEditor = 'Document - Editor',
    Folders = 'Folders',
    Interaction = 'Interaction',
    NotesEditor = 'Notes - Editor',
    Relationships = 'Relationships',
}
