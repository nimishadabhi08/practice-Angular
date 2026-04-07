export interface AccountTypeTabsModel {
    Title:        string;
    Object:       string;
    Error:        string;
    Count:        number;
    Action:       string;
    Method:       string;
    PostURL:      string;
    AccountTypes: AccountType[];
}

export interface AccountType {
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
    ContactInfo = 'Contact Info',
    Credentials = 'Credentials',
    Folders = 'Folders',
    Interaction = 'Interaction',
    NotesEditor = 'Notes - Editor',
    Relationships = 'Relationships',
}
