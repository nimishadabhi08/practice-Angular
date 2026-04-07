export interface DownloadAgentPostDataStruct {
  Data: DataStruct;
}

export interface DataStruct {
  AgentName: string;
  ClientID: string;
  SiteID: string;
  DownloadTXT: boolean;
}
