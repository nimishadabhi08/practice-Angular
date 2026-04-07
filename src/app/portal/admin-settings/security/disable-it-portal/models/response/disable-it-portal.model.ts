export interface DisableITPortalModel {
    Title:                 string;
    Action:                string;
    Method:                string;
    SubmitURL:             string;
    PostDataStruct:        string;
    DisablePortalSettings: DisablePortalSettings;
}

export interface DisablePortalSettings {
    Type:    string;
    Title:   string;
    Name:    string;
    Value:   number;
    Note:    string;
    Display: boolean;
    Options: Option[];
}

export interface Option {
    RadioOptions: RadioOption[];
}

export interface RadioOption {
    Value:    string;
    Text:     string;
    Selected: boolean;
}
