import { FileRepository } from "./file-repository.model";

export interface FileRepositories {
    Title: string;
    RepositoryCount: number;
    Repositories: FileRepository[];
}