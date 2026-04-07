export interface LogsModel {
  LogList: LogItem[];
}

export interface LogItem {
  FileName: string;
  ProcessingTime: string;
  RuleName: string;
  ItemName: string;
}
