export interface PasswordStrengthDataModel {
    CredentialType: string;
    CredentialID: number;
    UpperCase: boolean;
    LowerCase: boolean;
    SpecialChar: boolean;
    Numeric: boolean;
    MinLen: number;
}

export interface PasswordStrengthModel {
    ItemType: string;
    ItemID: number;
    Data: PasswordStrengthDataModel;
}