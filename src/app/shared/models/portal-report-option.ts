import { ObjectType } from './enums/object-type.enum';

export interface PortalReportOption {
  title: string;
  name: ObjectType | string;
  checked: boolean;
  checkforlisting: boolean;
}
