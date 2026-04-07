import { PrimeOption } from '../../../../../../../shared/models/prime-option.model';

export interface PpEnable {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface PpUrl {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface PpEmail {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface PpPass {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface PpPassphrase {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Maxlength: number;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface RadioOption {
  Value: string;
  text: string;
  Selected: boolean;
}

export interface Option {
  RadioOptions: RadioOption[];
}

export interface PpDeleteMSPAccounts {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface PassportalMSPModel {
  Title: string;
  ppEnable: PpEnable;
  ppEnableV2: PpEnable;
  ppUrl: PpUrl;
  ppEmail: PpEmail;
  ppPass: PpPass;
  ppPassphrase: PpPassphrase;
  Action: string;
  Method: string;
  TestURL: string;
  TestPostDataStruct: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  ImportCustomerSettingsURL: string;
  ResyncPasswordsURL: string;
  ResyncPasswordsDataStruct: string;
  ppDeleteMSPAccounts: PpDeleteMSPAccounts;
  ppImportUP: ppImportUP;
  ppImportUPWarningIfTurnON: string;
}


export interface TwoFACode {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface TestPassportalMSPModel {
  Success: boolean;
  Message: string;
  TwoFAEnabled: boolean;
  TwoFAMethod: string;
  TwoFAKey: string;
  VerfyText: string;
  PushText: string;
  ResponseUser: string;
  ResponseAuth: string;
  TwoFACode: TwoFACode;
  Action: string;
  Method: string;
  VerifyPushURL: string;
  VerifyPostDataStruct: string;
  PushPostDataStruct: string;
}

export interface CustomerDisplayType {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface PassportalMSPImportCustomerSettingsModel {
  Title: string;
  Note: string;
  CustomerDisplayType: CustomerDisplayType;
  DisplayCustomersURL: string;
  DisplayCustomersPostDataStruct: string;
  ImportCustomersURL: string;
  ImportCustomersPostDataStruct: string;
  ImportCustomersDeveloperNote: string;
  PortalCustomers: PortalCustomer[];
}

export interface PortalCustomer {
  ClientID: number;
  ClientName: string;
  ForeignClientID: null | number;
}

export interface ppImportUP {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Display: boolean;
  Note: string;
}
