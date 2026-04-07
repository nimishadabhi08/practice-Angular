export interface UsersModel {
    name:        string;
    icon:        string;
    description: string;
    Warning: string;
    DeletedUsers: number;
    LicensedUsers: number;
    ReadOnlyCompanyUsers: number;
    TotalUsers: number;
    dataGrid:    DataGrid[];
}

export interface DataGrid {
    AccessLevel:      number;
    Access:           Access;
    currentlogindate: Date | null;
    currentlogintime: Date | null;
    Disabled:         boolean;
    FullName:         null | string;
    FirstName:        null | string;
    LastName:         null | string;
    MiddleInitial:    null | string;
    UserID:           number;
    username:         string;
    AddPermissions:   boolean;
    EditPermissions:  boolean;
    DelPermissions:   boolean;
    PasswordAccess:   boolean;
    PasswordAdmin:    boolean;
}

export enum Access {
    Admin = 'ADMIN',
    Companyuser = 'COMPANYUSER',
    User = 'USER',
}
