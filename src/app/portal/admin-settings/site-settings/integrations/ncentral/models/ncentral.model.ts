export interface NcentralModel {
  Title: string;
  NCCEnable: NccEnable;
  NableKey: NccEnable;
  SetupKey: Download;
  GenerateKey: Download;
  NableDefaultContactType: NableDefaultContactType;
  NableDisableSiteSync: NableDisableSiteSync;
  NableSyncContacts: NccEnable;
  Download: Download;
  Tabs: Tab[];
  Status?: boolean;
  Message?: string;
}

export interface Download {
  Title?: string;
  Text: string;
  URL: string;
  Note: string;
  Display: boolean;
}

export interface NccEnable {
  Type: string;
  Title: string;
  Name: string;
  Value?: boolean;
  Text: string;
  Note: string;
  Display: boolean;
  Placeholder?: string;
}

export interface NableDisableSiteSync {
  Type: string;
  Title: string;
  Name: string;
  Value?: boolean;
  Text: string;
  Note: string;
  Display: boolean;
  Placeholder?: string;
}

export interface NableDefaultContactType {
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
  ContactTypeID: string;
  ContactType: string;
  Selected: boolean;
}

export interface Tab {
  Title: string;
  URL: string;
}
