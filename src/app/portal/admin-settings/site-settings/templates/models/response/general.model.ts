export interface GeneralModel {
  Title: string;
  Tabs: Tab[];
}

export interface Tab {
  Title: string;
  Note?: string;
  Action?: string;
  Method?: string;
  SaveURL?: string;
  PostDataStruct?: string;
  DeleteURL?: string;
  TemplateID?: number;
  TemplateName?: HideEmptyFields;
  TemplateDescription?: HideEmptyFields;
  HideEmptyFields?: HideEmptyFields;
  LockClients?: HideEmptyFields;
  ShowInGeneralTab?: HideEmptyFields;
  ShowInSeperateTab?: HideEmptyFields;
  HideInPublicArea?: HideEmptyFields;
  URL?: string;
}

export interface HideEmptyFields {
  Type: string;
  Title: string;
  Name: string;
  Value?: boolean;
  Text: null | string;
  Note: string;
  Display: boolean;
  Placeholder?: string;
  Maxlength?: number;
}


