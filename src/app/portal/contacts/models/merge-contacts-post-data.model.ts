export interface MergeContactsPostData {
  Data: MergeInfo;
}

export interface MergeInfo {
  MergeContactID: string;
  KeepContactID: string;
}
