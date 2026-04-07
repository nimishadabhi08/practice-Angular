export interface AgreementDatagridItem {
  item: string;
  itemImage: string;
  clientid: number;
  agreementtypeid: number;
  AgreementSubTypeID: number | null;
  agreementsubtypename: null | string;
  cost: number | null;
  clientname: string;
  Description: string;
  AgreementID: number;
  itemType: string;
  Vendor: null | string;
  Number: number | null;
  IssueDate: Date | null;
  ExpireDate: Date;
  submitdate: Date;
  inout: null;
  inoutuser: null;
  inoutdatetime: null;
}
