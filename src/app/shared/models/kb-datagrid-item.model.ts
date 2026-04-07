export interface KbDatagridItem {
  deleted: boolean | null;
  clientname: null | string;
  clientid: number | null;
  inout: boolean | null;
  inoutuser: null | string;
  inoutdatetime: Date | null;
  inoutNotes: null;
  submitdate: Date | null;
  kbsubcategoryid: number | null;
  KBCategoryID: number | null;
  KBCategoryName: null | string;
  KBSubcategoryName: null | string;
  kbid: number;
  kbname: null | string;
  description: null | string;
  ModifiedBy: null | string;
  modifieddate: Date | null;
  modifiedtime: Date | null;
  filedeleted: boolean | null;
  Filename: null | string;
  filesize: number | null;
  classid: any;
  classname: any;
}