export interface GenerateLogsModel {
  Count: number;
  ItemType: string;
  Logs: LogItem[];
  Message: string;
  Success: boolean;
  Title: string;
}

export interface LogItem {
  Date?: string;
  GroupName?: string;
  IP?: string;
  Time?: string;
  Title?: string;
  TitleURL?: string;
  LogType?: string;
  UserName?: string;
  ClientNName?: string;
  NewPassword?: string;
  NewUsername?: string;
  ObjectName?: string;
  OldPassword?: string;
  OldUsername?: string;
  Host?: string;
  Reason: string;
}

export interface UserAccessLog {
  Items: LogItem[];
}

export interface AdminAccessLog {
  Items: LogItem[];
}

export interface LoginLogoutLog {
  Items: LogItem[];
}

export interface PasswordAccessLog {
  Items: LogItem[];
}
