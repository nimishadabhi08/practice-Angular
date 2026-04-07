import { TabName } from './enums/tab-name.enumt';

export interface Tab {
  Count: number;
  HideEmptyFields: boolean;
  TabID?: number;
  TabName: string | TabName;
  TabType: string;
}
