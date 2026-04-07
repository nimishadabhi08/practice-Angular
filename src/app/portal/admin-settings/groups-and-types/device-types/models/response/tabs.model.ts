export interface DeviceTypeTabsModel {
    Title:       string;
    Object:      string;
    Error:       string;
    Count:       number;
    Action:      string;
    Method:      string;
    PostURL:     string;
    DeviceTypes: DeviceType[];
}

export interface DeviceType {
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
    Configurations = 'Configurations',
    Credentials = 'Credentials',
    DeviceConfigurationRelationships = 'Device Configuration.Relationships',
    Folders = 'Folders',
    Hardware = 'Hardware',
    Interaction = 'Interaction',
    Management = 'Management',
    NetworkInterfaces = 'Network Interfaces',
    NotesEditor = 'Notes - Editor',
    Services = 'Services',
    SwitchPorts = 'Switch Ports',
}
