import { ClientAssignmentModel } from "./client-assignment.model";

export interface DetailsAssignmentModel {
    Clients: ClientAssignmentModel[];
    ID: number;
    Message: string;
    Success: boolean;
    Type: string;
}