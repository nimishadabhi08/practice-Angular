export interface ImportDevicesModel {
  Success: boolean;
  Response: Response[];
  Message?: string;
}

export interface Response {
  Site: string;
  Response: string;
}
