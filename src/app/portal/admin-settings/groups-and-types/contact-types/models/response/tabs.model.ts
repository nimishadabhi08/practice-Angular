export interface ContactTypeTabsModel {
    Title:        string;
    Object:       string;
    Error:        string;
    Count:        number;
    Action:       string;
    Method:       string;
    PostURL:      string;
    ContactTypes: ContactType[];
}

export interface ContactType {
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
    AssignedDevices = 'Assigned Devices',
    ContactInfo = 'Contact Info',
    Credentials = 'Credentials',
    Folders = 'Folders',
    Interaction = 'Interaction',
    NotesEditor = 'Notes - Editor',
    Relationships = 'Relationships',
    Skills = 'Skills',
}
