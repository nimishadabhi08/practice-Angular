export interface ContactDatagridItem {
  item: string;
  foreignContactID: null;
  firstName: string;
  itemType: string;
  contacttypeid: number;
  ext: null | string;
  lock: boolean;
  lockclients: boolean | null;
  clientid: number;
  ContactID: number;
  Description: null | string;
  MiddleInitial: null | string;
  LastName: null | string;
  submitdate: Date | null;
  cell: null | string;
  email: null | string;
  IssueDate: null;
  techtel: null | string;
  clientname: string | null;
  sitename: string | null;
  siteid: number | null;
  InOut: boolean | null;
  InoutUser: null | string;
  InOutNotes: null | string;
  InOutDateTime: Date | null;
  Telephone: string;
}
