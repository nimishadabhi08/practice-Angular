export interface SecurityGroupsModel {
    Title:          string;
    GroupType:      string;
    Dynamic:        boolean;
    Description:    string;
    Error:          string;
    Action:         string;
    Method:         string;
    PostURL:        string;
    PostDataStruct: string;
    GroupCount:     number;
    SecurityGroups: SecurityGroup[];
}

export interface SecurityGroup {
    GroupID:                   string;
    GroupName:                 string;
    SecurityGroupMemberCount?: number;
    ViewEditURL?:              string;
    Action?:                   string;
    Method?:                   string;
    PostURL?:                  string;
    PostDataStruct?:           string;
    GroupMembers?:             GroupMember[];
}

export interface GroupMember {
    ContactID: string;
    FullName:  string;
}
