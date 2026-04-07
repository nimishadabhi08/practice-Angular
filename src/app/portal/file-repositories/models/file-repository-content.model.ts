import { FileRepositoryNode } from "./file-repository-node.model";

export interface FileRepositoryContent {
    Title: string;
    RepositoryID: string;
    RepositoryName: string;
    RepositoryPaths: {
        Path: string
    }[];
    Error: string;
    Folders?: FileRepositoryNode[];
    Files?: FileRepositoryNode[];
}