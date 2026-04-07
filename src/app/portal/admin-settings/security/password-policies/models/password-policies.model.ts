export interface PasswordPoliciesModel {
  Title: string;
  Action: string;
  Method: string;
  SubmitURL: string;
  PostDataStruct: string;
  EncryptionKeySettings: EncryptionKeySetting[];
  PasswordPromptSettings2: DisableRemember2FaCodeSettings;
  PasswordExpirationSettings: PasswordExpirationSettings;
  PasswordMaximumAgeSettings: PasswordMaximumAgeSettings;
  OTPSettings: DisableRemember2FaCodeSettings;
  OTPSendToSettings: DisableRemember2FaCodeSettings;
  DisableRemember2FACodeSettings: DisableRemember2FaCodeSettings;
  EnableUsernameSearch: DisableRemember2FaCodeSettings;
  PortalAuthSettings: DisableRemember2FaCodeSettings;
  UserPasswordListSettings: DisableRemember2FaCodeSettings;
  DisableSavePasswordSettings: DisableRemember2FaCodeSettings;
  PasswordGeneratorSettings: PasswordGeneratorSettings;
  DisplayCredentialsInList: DisplayCredentialsInListsettings;
  ShowPasswordChanges: DisableRemember2FaCodeSettings;
  ExtensionAutoFillCredential: DisableRemember2FaCodeSettings,
  Require2FACodeToAccessPortalPasswords: DisableRemember2FaCodeSettings,
  Require2FACodeToAccessPortal2FAs: DisableRemember2FaCodeSettings
  PasswordPluginDefaultLogOutHours: PasswordMaximumAgeSettings;
  DisplayAdditionalCredentialsInGeneralTab: DisplayAdditionalCredentialsInGeneralTab;
  PassphraseGeneratorSettings: PassphraseGeneratorSettings;
}

export interface DisableRemember2FaCodeSettings {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Options: DisableRemember2FACodeSettingsOption[];
}

export interface DisableRemember2FACodeSettingsOption {
  RadioOptions: RadioOption[];
}

export interface RadioOption {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface DisplayCredentialsInListsettings {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean | number;
  Text: string;
  Note: string;
  Options: DisplayCredentialsInListsettingsOptions[];
}

export interface DisplayCredentialsInListsettingsOptions {
  RadioOptions: RadioOption[];
}

export interface EncryptionKeySetting {
  Title: string;
  Note: string;
  Display: boolean;
  Action?: string;
  Method?: string;
  SubmitURL?: string;
  PostDataStruct?: string;
  Text?: string;
  DisplayMigrate?: boolean;
}

export interface PasswordExpirationSettings {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Options: DisableRemember2FACodeSettingsOption[];
  Action: string;
  Method: string;
  SubmitURLPWExpireAUsersOn: string;
  PostDataStructPWExpireAllUsersOn: string;
  SubmitURLPWExpireAllUsersOff: string;
  PostDataStructPWExpireAllUsersOff: string;
}

export interface PasswordGeneratorSettings {
  Title: string;
  Name: string;
  Note: string;
  PasswordGenerationOptions: DisplayCredentialsInListsettings[];
  PasswordLengthOptions: JarrPasswordLengthOptions;
  ApplyPasswordPolicyPortalObject: DisplayCredentialsInListsettings;
}

export interface JarrPasswordLengthOptions {
  Title: string;
  Name: string;
  Note: string;
  Options: JarrPasswordLengthOptionsOption[];
}

export interface JarrPasswordLengthOptionsOption {
  arrDDPasswordGeneratorLengthOptions: ArrDDPasswordGeneratorLengthOption[];
}

export interface ArrDDPasswordGeneratorLengthOption {
  NumID: string;
  NumName: string;
  Selected: boolean;
}

export interface PasswordMaximumAgeSettings {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Text: number;
  Note: string;
}

export interface DisplayAdditionalCredentialsInGeneralTab {
  Display: boolean;
  Name: string;
  Note: string;
  Options: DisableRemember2FACodeSettingsOption;
  Title: string;
  Type: string;
  Value: number;
}

export interface PassphraseGeneratorSettings {
  Name: string;
  Note: string;
  PassphraseGenerationOptions: PassphraseGenerationOptions[]
  Title: string;
}

export interface PassphraseGenerationOptions {
  Display: boolean;
  Name: string;
  Note: string;
  Placeholder: string;
  Text: string;
  Title: string;
  Type: string;
  Value: string;
}
