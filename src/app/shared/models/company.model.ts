import { Breadcrumb } from './breadcrumb.model';
import { ObjectType } from './enums/object-type.enum';
import { IObject } from './iobject.interface';
import { ScoreBoard } from './scoreboard.model';
import { Tab } from './tab.model';

export class Company implements IObject {
  ItemType: ObjectType;
  Method: string | undefined;
  DelPermissions: string | undefined;
  EditPermissions: string | undefined;
  Active: string | undefined;
  Error: string | undefined;
  HTMLTitle: string | undefined;
  Title: string | undefined;
  AlertActive: string | undefined;
  AlertActiveHeader: string | undefined;
  ParentClientID: number | undefined;
  ParentClientName: string | undefined;
  NotesHTML: boolean | undefined;
  RemoteAccessHTML: boolean | undefined;
  SiteName: string | undefined;
  SiteID: number | undefined;
  ACLCConfigObjects: boolean | undefined;
  ACLUConfigObjects: boolean | undefined;
  RemoteTime: Date;
  RemoteName: string | undefined;
  RemoteDate: Date;
  RemoteAccess: string | undefined;
  LogoID: number | undefined;
  slogan: string | undefined;
  Abbreviation: string | undefined;
  notes: string | undefined;
  notetime: Date;
  notebit: boolean | undefined;
  notename: string | undefined;
  notedate: Date;
  website: string | undefined;
  DenyUsers: boolean | undefined;
  ACLCAccounts: boolean | undefined;
  ACLCReporting: boolean | undefined;
  ACLUAgreements: boolean | undefined;
  ACLUSubnets: boolean | undefined;
  ACLUContacts: boolean | undefined;
  ACLUDevices: boolean | undefined;
  ACLUAccounts: boolean | undefined;
  address1: string | undefined;
  address2: string | undefined;
  city: string | undefined;
  state: string | undefined;
  zip: string | undefined;
  telephone: string | undefined;
  addFax: string | undefined;
  CountryIDISO3: string | undefined;
  ACLCSubnets: boolean | undefined;
  ACLCAgreements: boolean | undefined;
  ACLCContacts: boolean | undefined;
  ACLCDevices: boolean | undefined;
  clientname: string | undefined;
  SecondaryUserID: number | undefined;
  lockclients: boolean | undefined;
  lock: boolean | undefined;
  ModifiedDate: Date;
  mod_date: Date;
  SubmitDate: Date;
  SubmitTime: Date;
  ACLUDocuments: boolean | undefined;
  ACLCLists: boolean | undefined;
  ACLULists: boolean | undefined;
  sharepoint: null | undefined;
  Diagram: string | undefined;
  ContactID: number | undefined;
  UserID: number | undefined;
  remoteaccess: string | undefined;
  AccountManagerID: number | undefined;
  AddressID: number | undefined;
  Status: string | undefined;
  startdate: Date;
  foreignClientID: null | undefined;
  showscoreboard: number | undefined;
  ClientTypeID: number | undefined;
  AllowUsersReport: boolean | undefined;
  clienttype: string | undefined;
  ForeignType: null | undefined;
  ClientID: number | undefined;
  Breadcrumb: Breadcrumb[];
  UserTimezoneCreatedDateTime: Date;
  UserTimezoneModifiedDateTime: Date;
  FullAddress: string | undefined;
  NotesRevisionCount: number | undefined;
  Tabs: Tab[];
  Dropdowns: any[];
  ScoreBoard: ScoreBoard;
  CopyCompany: CopyCompany;
  LogoSrc: string | undefined;
  DiagramSrc: string | undefined;
  Engineer: Engineer;
  Manager: Engineer;
  Contact: CompanyContact;
  Expirations: Expiration[];
  SecurityGroup: SecurityGroup;
  AccessDenied: boolean | undefined;
  Message: string | undefined;
  AccessErrorAdminNotes: string | undefined;
}

export interface CompanyContact {
  ContactID: number;
  Email: string;
  FullName: string;
}

export interface CopyCompany {
  Header: string;
  Description: string;
}

export interface Engineer {
  Email: string;
  FullName: string;
}

export interface Expiration {
  Icon: string;
  RID: string;
  Count: number;
  Caption: string;
}

export interface SecurityGroup {
  GroupID:      number;
  GroupName:    string;
  GroupMembers: CompanyContact[];
}
