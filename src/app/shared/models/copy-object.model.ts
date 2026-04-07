export interface CopyObject {
  Success: boolean;
  Message: string;
  DeviceID?: number;
  DeviceTypeID?: number;
  SiteID?: string | number;
  ConfigObjectID?: number;
  DocumentID?: number;
  KBID?: number;
  ClientID: number;
}