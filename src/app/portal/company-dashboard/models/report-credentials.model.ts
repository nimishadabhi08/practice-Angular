import { LocalCredential } from '../../../shared/models/local-credential.model';

export interface ReportCredentials {
    Title: string;
    ObjectCredential: LocalCredential;
    Credentials: LocalCredential[];
}