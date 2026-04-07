export interface PortalExportModel {
    Title:       string;
    Description: string;
    Count:       number;
    PXSetups:    PXSetup[];
}

export interface PXSetup {
    ITPortalSyncApproval:      ItPortalSyncApproval;
    User:                      string;
    LastConnected:             string;
    MachineName:               string;
    IPAddress:                 string;
    Approved?:                 string;
    UserID?:                   number;
    UserURL?:                  string;
    Action?:                   string;
    Method?:                   string;
    EnableDisableURL?:         string;
    PostDataStruct?:           string;
}

export interface ItPortalSyncApproval {
    Type:    string;
    Title:   string;
    Name:    string;
    Value:   boolean;
    Text:    string;
    Note:    string;
    Display: boolean;
}
