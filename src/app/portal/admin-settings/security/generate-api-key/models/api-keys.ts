export interface APIKeys {
  Title: string;
  Success: boolean;
  Message: string;
  Description: string;
  APIKeyDescription: APIKeyDescription;
  GenerateButtonText: string;
  Note?: string;
  APIKeyCount: number;
  APIKeysTitle: string;
  APIKeys: APIKey[];
  APIKeysNotFound: string;
  APIerrMessage: string;
  RequireUpdate: boolean;
}

export interface APIKeyDescription {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Text: string;
  Note: string;
}

export interface APIKey {
  APIKeyID: string;
  Description: string;
  LastConnectedIP: string;
  LastConnectedIPdatetime: string;
  UserTimezoneLastConnectedIPdatetime?: string;
}
