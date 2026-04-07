export interface LinksModel {
  Title: string;
  Note: string;
  LinkName: Link;
  LinkURL: Link;
  Action: string;
  Method: string;
  SubmitURL: string;
  SubmitDataStruct: string;
  ExternalLinks: ExternalLink[];

  //Dropdowns: {
  //  LinkTargets: LinkTarget
  //}[];

  LinkTarget: LinkTarget
}

export interface ExternalLink {
  LinkOrder: string;
  LinkName: string;
  LinkURL: string;
  LinkTarget : string;
  LinkID: string;
  LinkGroupID: string;
  LinkGroupName: string;
}

export interface Link {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

//export interface LinkTarget {
//  Selected: boolean;
//  Text: string;
//  Value: string | any;
//}


export interface ExternalLinkGroup {
  LinkGroupID: string;
  LinkGroupName: string;
}

export interface LinkTarget {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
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
