export interface AutomateModel {
  Title: string;
  DisabledMessage: string;
  DisabledURL: string;
  DisabledMessageDisplay: boolean;
  SectionDisplay: boolean;
  SectionHeader: string;
  LabtechEnable: Labtech;
  NoteLine1: string;
  NoteLine2: string;
  DownloadURL: string;
  NoteLine3: string;
  LabtechServer: Labtech;
  LabtechAPIKey: Labtech;
  LabtechDeleteSync: LabtechDeleteSync;
  Tabs: Tab[];
  Status?: boolean;
  Message?: string;
  LabtechAutomateServer: Labtech;
}

export interface Labtech {
  Type: string;
  Title: string;
  Name: string;
  Placeholder?: string;
  Display: boolean;
  Text: string;
  Note: string;
  Value?: boolean;
}

export interface LabtechDisableSiteSync {
  Type: string;
  Title: string;
  Name: string;
  Placeholder?: string;
  Display: boolean;
  Text: string;
  Note: string;
  Value?: boolean;
}

export interface LabtechDeleteSync {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: boolean;
  Note: string;
}

export interface Tab {
  Title: string;
  CloudWarning?: string;
  CloudWarningDisplay?: boolean;
  Note?: string;
  LabtechDisableSiteSync: LabtechDisableSiteSync;
}

