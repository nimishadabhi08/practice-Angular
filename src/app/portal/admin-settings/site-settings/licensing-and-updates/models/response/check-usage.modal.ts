export interface CheckUsageModel {
    Title:  string;
    Counts: Count[];
}

export interface Count {
    LicenseType:  string;
    LicenseCount: number | string;
}
