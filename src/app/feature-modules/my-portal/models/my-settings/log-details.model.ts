export interface LogDetailsModel {
  UserAccessLogs: AccessLogs;
  AdminAccessLogs: AccessLogs;
}

export interface AccessLogs {
  Title: string;
  LogCount: number;
  Error: string;
  AccessLogs: AccessLogItem[];
}

export interface AccessLogItem {
  IP: string;
  Link: string;
  LinkURL: string;
  ModifiedDate: string;
  URLTarget: string;
}
