export interface SingleSecurityGroupModel {
    Title:                string;
    GroupType:            string;
    Dynamic:              boolean;
    Description:          string;
    Error:                string;
    GroupID:              null;
    GroupName:            null;
    Action:               string;
    Method:               string;
    PostURL:              string;
    PostDataStruct:       string;
    GroupMemberCount:     number;
    SecurityGroupMembers: Array<SecurityGroupMemberClass | string>;
}

export interface SecurityGroupMemberClass {
    ContactID: string;
    FullName:  string;
    Company:   string;
    Email:     string;
    Selected:  boolean;
}
