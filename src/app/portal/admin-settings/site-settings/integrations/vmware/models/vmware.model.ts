export interface VmwareModel {
  Title: string;
  Header: string;
  NoteLine1: string;
  NoteLine2: string;
  NoteOptions: string;
  VMagentName: VMagentName;
  VMClientID: VMClientID;
  DownLoadTextAgentButtonText: string;
  DownLoadAgentButtonText: string;
}

export interface VMClientID {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface Option {
  RadioOptions: RadioOption[];
}

export interface RadioOption {
  ClientID: string;
  ClientName: string;
  Selected: boolean;
}

export interface VMagentName {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}
