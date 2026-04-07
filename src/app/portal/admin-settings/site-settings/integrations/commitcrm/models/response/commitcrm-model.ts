export interface CommitCRMModel {
  Title: string;
  KBTitle: string;
  KBURL: string;
  JupiterKBTitle: string;
  JupiterKBURL: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  CommitCRMURL: CommitCRMURL;
  CommitCRMURLParams: CommitCRMURLParams;
  SetExternalKey: SetExternalKey;
}

export interface CommitCRMURL {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface CommitCRMURLParams {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface SetExternalKey {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

