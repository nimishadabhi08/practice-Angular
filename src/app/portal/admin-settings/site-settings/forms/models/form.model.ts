import { Tab } from '../../../../../shared/models/tab.model';

export interface FormModel {
  ItemType?: string;
  Method?: string;
  DelPermissions?: string;
  EditPermissions?: string;
  Active?: string;
  Error?: string;
  HTMLTitle?: string;
  Title?: string;
  AlertActive?: string;
  AlertActiveHeader?: string;
  FormID?: number;
  FormName?: string;
  Description?: string;
  Public?: boolean;
  FormTypeID?: number;
  mod_date?: Date;
  Approver?: null;
  ApproverGroup?: null;
  AssignedToUser?: null;
  AssignedToGroup?: null;
  SubmitBy?: number;
  SubmitDate?: Date;
  SubmitTime?: Date;
  ModifiedBy?: number;
  ModifiedDate?: Date;
  ModifiedTime?: Date;
  Deleted?: boolean;
  PublicOptions?: boolean;
  UseUserEmailAsSender?: boolean;
  ClientID?: number;
  NotifyAdd?: boolean;
  NotifyEdit?: boolean;
  EmailSubject?: null;
  DeletedByID?: number;
  DeletedByName?: string;
  clientname?: null;
  FormType?: string;
  FormTypeDescription?: string;
  iFirstName?: string;
  iLastName?: string;
  iMiddleInitial?: null;
  cFirstName?: string;
  cLastName?: string;
  cMiddleInitial?: null;
  UserTimezoneCreatedDateTime?: Date;
  UserTimezoneModifiedDateTime?: Date;
  Permalink?: string;
  SenderEmailAddress?: string;
  NotifyList?: NotifyList;
  Tabs?: Tab[];
  Dropdowns?: Dropdown[];
  InOut?: boolean | null;
  PublicLink?: string;
  HideEmptyFields?: boolean;
}

export interface PublicLink {
  Message: string;
  Success: boolean;
  URL: string;
}

export interface Dropdown {
  FormTypes?: FormType[];
  AssignToUsers?: AssignToUser[];
  AssignToGroups?: AssignToGroup[];
  FormEmailSubjects?: FormEmailSubject[];
}

export interface AssignToGroup {
  GroupID: string;
  GroupName: string;
  Selected: boolean;
}

export interface AssignToUser {
  ContactID: string;
  ContactName: string;
  Selected: boolean;
}

export interface FormEmailSubject {
  EmailSubjectID: string;
  EmailSubject: string;
  Selected: boolean;
}

export interface FormType {
  FormTypeID: string;
  FormType: string;
  Selected: boolean;
}

export interface NotifyList {
  ItemType: string;
  ItemID: number;
  Count: number;
  Status: string;
  Error: string;
  NotifyList: NotifyItem[];
}

export interface NotifyItem {
  ContactID: string;
  FormNotificationID: string;
  GroupID: string;
  NotifyName: string;
}

export interface FormTypesModel {
  FormTypes: FormType[];
}
