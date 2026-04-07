export class NcentralDeviceTypeMappingsResponse {
    Dropdowns: {
        DeviceTypes: {
            DeviceTypeID: number;
            DeviceTypeCingular: string;
            Selected: boolean;
        }[];
        Clients: {
            ClientID: string;
            ClientName: string;
            Selected: boolean;
        }[];
    };
    ForeignTypes?: {
        Action: string;
        DeviceTypeID: number;
        DeviceTypeName: string;
        DeviceTypePostDataStruct: string;
        ForeignType: string;
        ForeignTypeID: string;
        Method: string;
        Source: string;
        UpdateURL: string;
        DHCP: string;
    }[];
    ForeignSites?: {
        Action: string;
        ExistingCompanyExistingSitePostDataStruct: string;
        ExistingCompanyNewSitePostDataStruct: string;
        ForeignClientID: string;
        ForeignClientName: string;
        ForeignSiteID: string;
        ForeignSiteName: string;
        MappedClientID: number | string;
        MappedClientName: string;
        MappedSiteID: number;
        MappedSiteName: string;
        Method: string;
        NewCompanyNewSitePostDataStruct: string;
        Source: string;
        Unmap: string;
        UpdateURL: string;
        FAILED?: boolean;
        ForeignTypeID: string;
    }[];
    Sites?: {
        ClientID: number;
        FacilityID: number;
        ForeignSiteName: string;
        SiteID: number;
        SiteName: string;
    }[];
}
