export interface QueueModel {
  QueueList: QueueListItem[];
}

export interface QueueListItem {
  ImportFileFailedID: number;
  FileName: string;
  FileSize: string;
  FailedTime: string;
}
