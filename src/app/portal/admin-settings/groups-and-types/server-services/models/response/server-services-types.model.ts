export interface ServerServicesTypesModel {
  Title: string;
  Description: string;
  Error: string;
  Count: number;
  ServerServices: ServerService[];
}

export interface ServerService {
  ServiceNameID: number;
  ServiceName: string;
  ServiceNameDescription: string;
}
