import { VMType } from './enums/vm-type.enum';

export interface VMInfoItem {
  VM: VMInfo[];
}

export interface VMInfo {
  Name?:       string;
  'Name-URL'?: string;
  Property?:   VMType;
  Value?:      string;
  URL?:        string;
}
