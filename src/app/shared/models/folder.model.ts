export interface Folder {
  FolderID: string;
  FolderTypeID: string;
  ItemType: string;
  ItemID: string;
  CustomerID: string;
  Name: string;
  Description: string;
  InputHost: string;
  Deleted: boolean;
  SubmitBy: string;
  SubmitDate: Date;
  SubmitTime: Date;
  UserTimezoneSubmitDateTime: Date;
  ModifiedBy: string;
  ModifiedDate: string;
  ModifiedTime: string;
  UserTimezoneModifiedDateTime: Date;
  OverwriteExistingFiles: boolean;
  UploadPermalink: string;
  FileCount: number;
  FileCountImage: number;
  Files: File[];
}

export interface File {
  FolderFileID: string;
  FolderID: string;
  CustomerID: string;
  FileContentType: string;
  FileName: string;
  FileSize: string;
  Deleted: boolean;
  InputHost: string;
  SubmitBy: string;
  SubmitDate: Date;
  SubmitTime: Date;
  UserTimezoneSubmitDateTime: Date;
  mod_date: string;
  UserTimezoneModifiedDateTime: Date;
  InOutUser: string;
  InOut: string;
  InOutDatetime: string;
  UserTimezoneInOutDateTime: string;
  InOutNotes: string;
  Description: string;
  FileIcon: string;
  ITPCode: string;
}