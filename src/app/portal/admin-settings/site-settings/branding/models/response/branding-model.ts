export interface BrandingModel {
  Title: string;
  Description: string;
  Tabs: Tab[];
}

export interface Tab {
  Title: string;
  Note: string;
  Action: string;
  Method: string;
  SaveURL: string;
  PostDataStruct: string;
  Rebrand: Rebrand;
  RebrandSmallLogo: RebrandLogo;
  RebrandFavLogo: RebrandLogo;
  CustomPortalURL: CustomPortalURL;
  LoginForm: LoginForm;
  RebrandMessage: LoginForm;
  RebrandDisclaimer: LoginForm;
  GlobalThemeSettings: any;
  CenterLeftMenuLogo: any;
}

export interface CustomPortalURL {
  Warning: string;
  BrandingURL: LoginForm;
  Display: boolean;
}

export interface LoginForm {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
  Maxlength?: number;
}

export interface Rebrand {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface Option {
  RadioOptions: RadioOption[];
}

export interface RadioOption {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface RebrandLogo {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: RebrandFavLogoOption[];
}

export interface RebrandFavLogoOption {
  RadioOptions: FavLogoRadioOption[];
}

export interface FavLogoRadioOption {
  DocumentID: string;
  Logo: string;
  Selected: boolean;
}
