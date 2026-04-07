export interface ContactGroupsModel {
    Title:             string;
    ItemType:          string;
    Description:       string;
    Error:             string;
    Action:            string;
    Method:            string;
    PostURL:           string;
    PostDataStruct:    string;
    CompanyGroupCount: number;
    ContactGroups:     ContactGroup[];
}

export interface ContactGroup {
    GroupID?:                 string;
    GroupName:                string;
    ContactGroupID?:          string;
    ContactGroupMemberCount?: number;
    EditURL?:                 string;
    Action?:                  string;
    Method?:                  string;
    PostURL?:                 string;
    PostDataStruct?:          string;
}

export interface Contact {
    ContactID: string;
    FullName: string;
    Selected: boolean;
}

export interface DropdownContact {
    ContactID: string;
    Contact: string;
    Selected: boolean;
}
