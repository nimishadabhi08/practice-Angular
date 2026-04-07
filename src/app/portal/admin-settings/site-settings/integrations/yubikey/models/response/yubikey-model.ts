export interface YubiKeyModel {
  Title: string;
  Tabs: Tab[];
  YubiKeyAccountList: YubiKeyAccount[]
}

export interface Tab {
  Title: string;
  URL: string;
}

export interface YubiKeyAccount {
  Name: string;
  YubiKeyAuthSettingID: string;
  ClientID: string;
  ApiKey: string;
}
