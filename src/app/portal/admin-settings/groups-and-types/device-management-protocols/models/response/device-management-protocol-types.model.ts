export interface DeviceManagementProtocolTypesModel {
    Title:           string;
    Description:     string;
    Error:           string;
    Count:           number;
    DeviceProtocols: DeviceProtocol[];
}

export interface DeviceProtocol {
    AccessID:          number;
    Access:            string;
}
