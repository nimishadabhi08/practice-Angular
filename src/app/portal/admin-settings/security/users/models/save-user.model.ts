export class SaveUserModel {
  UserID: number;
  Username: string;
  ContactID: string | number;
  Password: string;
  ConfirmPassword: string;
  ResetPassword: boolean;
  ClearPassword: boolean;
  Disabled: boolean;
  AccessLevel: number;
  PortalAuth: boolean;
  TwoFactorAuth: boolean;
  AuthAnvil: boolean;
  GAuthRequired: boolean;
  Radius: boolean;
  EnablePasswordExpiration: boolean;
  CustomEncryptionKey: string;
  ConfirmCustomEncryptionKey: string;
  DuoAuthRequired: boolean;
  DuoAuthSettings: [];
  DuoAuthSettingID: string;
  YubiKeyAuthRequired: boolean;
  YubiKeyAuthSettings: [];
  YubiKeyAuthSettingID: string;
  ExpireDate: Date;
}

