export interface NCCDisableSiteSync {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export class NCCSettingsResponse {
  Action: string;
  Method: string;
  NCCEnable: FieldData;
  NCCDelete: FieldData;
  NCCPassword: FieldData;
  NCCServer: FieldData;
  NCCUsername: FieldData;
  Tabs: {
    Title: string;
    URL?: string;
    ImportURL?: string;
    NCCDisableSiteSync: NCCDisableSiteSync;
    NCCDeviceSyncDeletion?: NCCDisableSiteSync;
    NCCUseDiscoveredName?: NCCDisableSiteSync;
  }[];
  TestPostDataStruct: {
    Data: {
      NCCServer: string;
      NCCUsername: string;
      NCCPassword: string;
    };
  };
  TestURL: string;
  Title: string;
  UpdatePostDataStruct: {
    Data: {
      NCC: boolean;
      NCCServer: string;
      NCCUsername: string;
      NCCPassword: string;
    };
  };
  UpdateURL: string;
}

interface FieldData {
  Display: boolean;
  Name: string;
  Note: string;
  Placeholder: string;
  Text: string;
  Title: string;
  Type: string;
  Value?: boolean;
}
