export interface CompanyInfo {
    Title:          string;
    Action:         string;
    Method:         string;
    SubmitURL:      string;
    PostDataStruct: string;
    CompanyID:      CompanyID;
    DomainName:     DomainName;
    SiteAdmin:      SiteAdmin;
    Logo:           Logo;
    Updated:        string;
}

export interface CompanyID {
    Type:    string;
    Title:   string;
    Name:    string;
    Value:   number;
    Note:    string;
    Options: CompanyIDOption[];
}

export interface CompanyIDOption {
    RadioOptions: Company[];
}

export interface Company {
    ClientID:   string;
    ClientName: string;
    Selected:   boolean;
}

export interface DomainName {
    Type:        string;
    Title:       string;
    Name:        string;
    Placeholder: string;
    Text:        string;
    Note:        string;
}

export interface Logo {
    Type:    string;
    Title:   string;
    Name:    string;
    Value:   number;
    Note:    string;
    Options: LogoOption[];
}

export interface LogoOption {
    RadioOptions: ReportingLogo[];
}

export interface ReportingLogo {
    DocumentID: string;
    Logo:       string;
    Selected:   boolean;
}

export interface SiteAdmin {
    Type:    string;
    Title:   string;
    Name:    string;
    Value:   number;
    Note:    string;
    Options: SiteAdminOption[];
}

export interface SiteAdminOption {
    RadioOptions: SiteAdminItem[];
}

export interface SiteAdminItem {
    UserID:       string;
    UserFullName: string;
    Selected:     boolean;
}
