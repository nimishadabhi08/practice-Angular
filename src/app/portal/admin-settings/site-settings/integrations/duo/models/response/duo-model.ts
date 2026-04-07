export interface DuoModel {
  Title: string;
  Tabs: Tab[];
  DuoAccountList: DuoAccount[]
}

export interface Tab {
  Title: string;
  URL: string;
}

export interface DuoAccount {
  Name: string;
  DuoAuthSettingID: string;
  ikey: string;
  skey: string;
  akey: string;
  host: string;
}
