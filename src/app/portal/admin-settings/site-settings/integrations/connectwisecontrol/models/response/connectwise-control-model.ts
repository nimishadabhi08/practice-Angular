import { PrimeOption } from '../../../../../../../shared/models/prime-option.model';

export interface CWControlEnable {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface Tab {
  Title: string;
  URL: string;
  Display: boolean;
}

export interface ConnectWiseControlModel {
  Title: string;
  CWControlEnable: CWControlEnable;
  CWControlEnableForAllUsers: CWControlEnable;
  ConnectwiseControlKeys: ConnectwiseControlKey[];
  Users: any;
  Tabs: Tab[];
  KBText: string,
  KBURL: string;
}

export interface ConnectwiseControlKey {
  Active: boolean;
  DateActivated: string;
  LastConnected: string;
  IP: string;
  ID: string;
  Name?: string;
  user_agent?: string;
}

