export interface LicensingModel {
    Title:          string;
    Action:         string;
    Method:         string;
    SubmitURL:      string;
    PostDataStruct: string;
    NewUpgradeFound: boolean;
    NewUpgradeMessage: string;
    Tabs:           Tab[];
}

export interface Tab {
    Title:                             string;
    Note:                              string;
    Licensedto?:                       AutoUpdateLicense;
    LicenseExpires?:                   AutoUpdateLicense;
    Users?:                            Users;
    LicenseFile?:                      LicenseFile;
    AutoUpdateLicense?:                AutoUpdateLicense;
    CustomerID?:                       AutoUpdateLicense;
    Action:                            string;
    Method:                            string;
    LicenseDetailsURL?:                string;
    LicenseDetailsDataStruct?:         string;
    TestCustomerIDURL?:                string;
    TestCustomerIDDataStruct?:         string;
    UpdateSettingsURL?:                string;
    UpdateSettingsDataStruct?:         string;
    BitFender?:                        BitFender;
    UpdateNotice?:                     AutoUpdateLicense;
    CheckUpdateURL?:                   string;
    CheckUpdateDataStruct?:            string;
    CheckBetaUpdateURL?:               string;
    CheckBetaUpdateDataStruct?:        string;
    RestorePreviousversionURL?:        string;
    RestorePreviousversionDataStruct?: string;
}

export interface AutoUpdateLicense {
    Type:         string;
    Title:        string;
    Name:         string;
    Value?:       boolean;
    Text:         string;
    Note:         string;
    Display:      boolean;
    Placeholder?: string;
    Disabled?:    boolean;
    Readonly?:    boolean;
}

export interface BitFender {
    Error:   string;
    Display: boolean;
}

export interface LicenseFile {
    Type:            string;
    Title:           string;
    Name:            string;
    UploadIFrameURL: string;
    FileName:        string;
    File:            string;
    Note:            string;
    Display:         boolean;
}

export interface Users {
    Type:                string;
    Title:               string;
    Name:                string;
    Placeholder:         string;
    Display:             boolean;
    Disabled:            boolean;
    Readonly:            boolean;
    Text:                number;
    Note:                string;
    CheckUserButtonText: string;
}
