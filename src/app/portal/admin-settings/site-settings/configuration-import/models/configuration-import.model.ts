export interface ConfigurationImportModel {
  name: string;
  icon: string;
  description: string;
  FileRepositories: FileRepositories;
  Tabs: Tab[];
}

export interface FileRepositories {
  Title: string;
  Count: number;
  Name: InputModel;
  Description: InputModel;
  Path: InputModel;
  FolderType: OptionModel;
  Account: AccountModel;
  AccessLevel: OptionModel;
  AddButtonText: string;
  testButtonText: string;
  Action: string;
  Method: string;
  FileRepositories: FileRepository[];
}

export interface OptionModel {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: RadioOption[];
}

export interface RadioOption {
  RadioOptions: RadioOptionItem[];
}

export interface RadioOptionItem {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface AccountModel {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: AccountOption[];
}

export interface AccountOption {
  RadioOptions: AccountRadioOption[];
}

export interface AccountRadioOption {
  AccountID: string;
  AccountName: string;
  Selected: boolean;
}

export interface InputModel {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Maxlength: number;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface FileRepository {
  Name: string;
  Description: string;
  ShareType: string;
  Account: string;
  Access: string;
  Path: string;
  Action: string;
  RepositoryID?: number;
  ShareTypeID?: number;
  AccountID?: number;
  AccessID?: number;
  UseThisRepository?: string;
}

export interface Tab {
  Title: string;
}
