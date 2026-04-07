import { ImportTypeEnum } from './import-type-enum';

export class ImportType {
  Title: string;
  Type: ImportTypeEnum | string;
  Icon: string;
  Description: string;
  Types?: any[];
}
