export interface CompanyGroupsModel {
    Title:             string;
    ItemType:          string;
    Description:       string;
    Error:             string;
    Action:            string;
    Method:            string;
    PostURL:           string;
    PostDataStruct:    string;
    CompanyGroupCount: number;
    CompanyGroups:     CompanyGroup[];
}

export interface CompanyGroup {
    GroupID?:                 string;
    GroupName?:               string;
    ClientName?:              string;
    ListID?:                  string;
    ListName?:                string;
    CompanyGroupMemberCount?: number;
    EditURL?:                 string;
    Action?:                  string;
    Method?:                  string;
    PostURL?:                 string;
    PostDataStruct?:          string;
}

export interface Company {
    ClientID: string;
    ClientName: string;
    Selected: boolean;
}
