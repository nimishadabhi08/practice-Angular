export interface AccountDatagridItem {
  accountNumber: null | string;
  item: string;
  clientID: number;
  description: null | string;
  itemImage: string;
  accountID: number;
  itemType: string;
  itemTypeID: number;
  inOut: null;
  inoutUser: null;
  inOutDateTime: null;
  company: string;
  WebSite: null | string;
  expireDate: Date | null;
  submitDate: Date;
  credentialType: string;
  credentialID: number | null;
  UserNameExists: boolean;
  PasswordExists: boolean;
}
