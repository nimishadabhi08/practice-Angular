export interface AuthenticationModel {
  Title: string;
  Tabs: Tab[];
}

export interface Tab {
  Title: string;
  Heading: string;
  ADAuth?: ADAuth;
  ADDomain?: AdDomain;
  ADProxy?: AdDomain;
  Action?: string;
  Method?: string;
  SubmitURL?: string;
  SubmitDataStruct?: string;
  ADTest?: ADTest;
  Message?: string;
  Count?: number;
  Domains?: DomainElement[];
  AutoCreateUsers: boolean;
}

export interface ADAuth {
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

export interface AdDomain {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: null | string;
  Note: string;
}

export interface ADTest {
  Heading: string;
  Display: boolean;
  Username: AdDomain;
  Password: AdDomain;
  ConfirmPassword: AdDomain;
  Action: string;
  Method: string;
  TestADURL: string;
  TestADDataStruct: string;
}

export interface DomainElement {
  DomainID: number;
  Domain: AdDomain | string;
  Options?: string;
  Action?: string;
  Method?: string;
  SaveSAMLURL?: string;
  SaveSAMLDataStruct?: string;
  DeleteURL?: string;
  SAMLIdPURL?: string;
}
