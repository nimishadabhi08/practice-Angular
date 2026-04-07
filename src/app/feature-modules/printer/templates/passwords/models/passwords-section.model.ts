import { LocalCredential } from "../../../../../shared/models/local-credential.model";

export interface PasswordSection {
    Title: string;
    SubSections: PasswordSubSection[];
}

export interface PasswordSubSection {
    Title: string;
    ObjectCredentials: ObjectCredentials;
    Credentials: LocalCredential[];
}

export interface ObjectCredentials {
    UserName: string;
    UserPassword: string;
    TwoFactorCode: string;
}
