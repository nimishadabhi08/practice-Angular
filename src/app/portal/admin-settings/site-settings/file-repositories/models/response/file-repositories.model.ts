export interface FileRepositoriesResponseModel {
  AccessLevel: Radio;
  AccountID: Radio;
  Action: string;
  Description: Input;
  Method: string;
  Name: Input;
  Path: Input;
  Repositories: FileRepository[];
  RepositoryCount: number;
  SaveDataStruct: string;
  SavetURL: string;
  Sharetype: Radio;
}

export interface Input {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Note: string;
  Display: boolean;
  Text: string;
}

export interface Radio {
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
  Selected: boolean;
  Value: any;
  Text: string;

}

export interface FileRepository {
  Name: string;
  Description: string;
  Path: string;
  AccountName: string;
  AccountID: string;
  AccessLevel: string;
  ClientID: string;
  ClientName: string;
  DeleteURL: string;
  ShareType: string;
  RepositoryID: number;
  ConfigurationPayload: string;
  SharePointClientID: string;
  SharePointClientName: string;
}
