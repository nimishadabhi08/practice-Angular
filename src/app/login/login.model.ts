export class User {
  constructor(usern?: string, password?: string, timeout?: number, configuredTimeout?: number, version?: number, hash?: string,
    B1?: string, loginCompany?: string, saveun?: boolean, savepw?: boolean, keyValue?: string, savekey?: boolean, FrolaEditorOptions?: string
  ) {
    this.usern = usern,
      this.password = password,
      this.timeout = timeout,
      this.configuredTimeout = configuredTimeout,
      this.version = version,
      this.B1 = B1,
      this.loginCompany = loginCompany,
      this.saveun = saveun,
      this.savepw = savepw,
      this.saveKey = savekey,
      this.keyValue = keyValue,
      this.hash = hash;
    this.FrolaEditorOptions = FrolaEditorOptions;
  }
  public usern: string;
  public password: string;
  public timeout: number;
  public configuredTimeout: number;
  public version: number;
  public B1: string;
  public loginCompany: string;
  public saveun: boolean;
  public savepw: boolean;
  public keyValue: string;
  public hash: string;
  public saveKey: boolean;
  public FrolaEditorOptions: string;
}
/*
B1 = Submit
Version = 4
LoginCompany
saveun
savepw
keyValue
*/
// tslint:disable-next-line: class-name
export class loginParam {
  public rID: string;
  public loginCompany: string;
  public key: string;
  public user: string;
  public version: string;
  public random: string;
  public domain: string;
  public cID: string;
  public message: string;
  public logo: string;
  public redirectUrl: string;
  public maintenanceError: string;
  public litob: boolean;
  public token?: string;
  public Request: string;
  public UserName: string;
  public Ticket: string;

  constructor(
    rID?: string,
    loginCompany?: string,
    key?: string,
    user?: string,
    version?: string,
    random?: string,
    domain?: string,
    cID?: string,
    litob?: boolean
  ) {
    this.rID = rID;
    this.loginCompany = loginCompany;
    this.key = key;
    this.user = user;
    this.version = version;
    this.random = random;
    this.domain = domain;
    this.cID = cID;
    this.litob = litob
  }
}


export class GoogleAuthSetupModel {
  public QRCode: string;
  public ManualCode: string;
  public DisplayRememberGOTP: boolean;
  public ShowPasswordChanges: boolean;
  public DisplayTempPasswords: boolean;
  public RememberGOTP: RememberGOTP;
  public OTP: OTP;
  public GAuthRequired: boolean;
}

export interface OTP {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
  Maxlength?: number;
}

export interface RememberGOTP {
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
