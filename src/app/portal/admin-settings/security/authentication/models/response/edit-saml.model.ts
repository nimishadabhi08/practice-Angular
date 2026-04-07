export interface EditSAMLModel {
    Title:                             string;
    Heading:                           string;
    Action:                            string;
    Method:                            string;
    SaveURL:                           string;
    SaveDataStruct:                    string;
    PostLoginUrl:                      FieldNameToDefineUserNameIdentity;
    PostLogoutUrl:                     FieldNameToDefineUserNameIdentity;
    RedirectLoginUrl:                  FieldNameToDefineUserNameIdentity;
    RedirectLogoutUrl:                 FieldNameToDefineUserNameIdentity;
    BindingType:                       BindingType;
    HashingAlgo:                       BindingType;
    IDPSigningCertificate:             SigningCertificate;
    SPRequestSigningCertificate:       SigningCertificate;
    spCertPassword:                    FieldNameToDefineUserNameIdentity;
    SignedAssertion:                   SendUsername;
    SignAuthReq:                       SendUsername;
    SendUsername:                      SendUsername;
	AutoCreateUsers:				   SendUsername;
    FieldNameToDefineUserNameIdentity: FieldNameToDefineUserNameIdentity;
}

export interface BindingType {
    Type:    string;
    Title:   string;
    Name:    string;
    Value:   string;
    Note:    string;
    Display: boolean;
    Options: Option[];
}

export interface Option {
    RadioOptions: RadioOption[];
}

export interface RadioOption {
    Value:    string;
    Text:     string;
    Selected: boolean;
}

export interface FieldNameToDefineUserNameIdentity {
    Type:        string;
    Title:       string;
    Name:        string;
    Placeholder: string;
    Display:     boolean;
    Text:        string;
    Note:        string;
}

export interface SigningCertificate {
    Type:            string;
    Title:           string;
    Name:            string;
    UploadIFrameURL: string;
    FileName:        string;
    File:            string;
    Note:            string;
    Display:         boolean;
    CertFileValue?:  string;
    CertNameValue?:  string;
}

export interface SendUsername {
    Type:    string;
    Title:   string;
    Name:    string;
    Value:   number;
    Note:    string;
    Display: boolean;
    Options: Option[];
}
