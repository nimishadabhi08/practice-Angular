export interface Office365TenancyList {
  Tenancy: string;
  AuthSettingID: string;
  Action: string;
  Method: string;
  AuthSettingsDeleteURL: string;
  AuthSettingsDeletetDataStruct: string;
  AuthSettingsDetailURL: string;
  AuthSettingsTestURL: string;
  AuthSettingsTestDataStruct: string;
}

export interface SiteCollection {
  hostname: string;
  dataLocationCode: string;
}

export interface SiteValue {
  id: string;
  name: string;
  siteCollection: SiteCollection;
  webUrl: string;
}

export interface SiteModel {
  value: SiteValue[];
}

export interface ItemModel {
  ItemType: ItemType;
  id: string;
  audio?: any;
  content?: any;
  createdBy?: any;
  cTag?: string;
  createdDateTime?: string;
  description?: string;
  eTag?: any;
  file?: any;
  fileSystemInfo?: any;
  folder?: any;
  image?: any;
  lastModifiedBy?: any;
  lastModifiedDateTime?: any;
  location?: any;
  name?: any;
  photo?: any;
  shared?: any;
  sharepointIds?: any;
  size?: any;
  specialFolder?: any;
  video?: any;
  webDavUrl?: string;
  webUrl?: string;
  parentReference?: any;
  loading?: boolean;
  quota?: any;
  checked?: boolean;
  "@microsoft.graph.downloadUrl"?: any;
}

export enum ItemType {
  HOME,
  TENANT,
  SITE,
  DRIVE,
  DOCUMENTS,
  FOLDER,
  FILE,
  SEARCH,
  CREATELINK
}

export interface AudioMetaData {
  value: SiteValue[];
}
