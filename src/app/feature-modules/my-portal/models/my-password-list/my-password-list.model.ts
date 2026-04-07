import { Breadcrumb } from '../../../../shared/models/breadcrumb.model';

export interface MyPasswordListModel {
  Title: string;
  Desription: string;
  Breadcrumb: Breadcrumb[];
  PersonalKeyChallengeFound: string;
  Password: AccessPasswordText;
  AccessPasswordText: AccessPasswordText;
  EnterPersonalKeyButtonText: string;
  AddPersonalKeyButtonText: string;
  ResetLinkText: string;
  Hint: string;
  Passwords: PasswordItem[];
  PasswordTypes: PasswordType[];
  Success: boolean;
  Message: string;
  CanRemoveRememberPersonalKey: boolean;
}

export interface PasswordItem {
  Type: string;
  Description: string;
  PasswordLocalID: number;
  URL: string;
  UserName: string;
  Password: string;
  Notes: string;
  is_2fa_qr_code_available: boolean;
  is_2fa_qr_recovery_codes_available: boolean;
}

export interface PasswordType {
  label: string;
  value: string;
}

export interface AccessPasswordText {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Maxlength: number;
  Display: boolean;
  Text: string;
  Note: string;
}
