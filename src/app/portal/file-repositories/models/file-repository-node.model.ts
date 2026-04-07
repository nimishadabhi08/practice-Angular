import { FileContentType } from "./file-content-type.enum";

export interface FileRepositoryNode {
    Name: string;
    URL: string;
    Icon?: string;
    Size?: string;
    Type?: FileContentType;
    Id?: string;
}