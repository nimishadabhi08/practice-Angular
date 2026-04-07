export interface ScoreboardModel {
  name: string;
  icon: string;
  description: string;
  Action: Action;
  Method: Method;
  SubmitURL: string;
  PostDataStruct: string;
  count: Count;
  datagrid: DatagridItem[];
  ScoreBoardFileterDetails: ScoreBoardFileterDetails;
  ScoreBoardSecondaryFileterDetails: ScoreBoardSecondaryFileterDetails;
  CompanyTypeGroup: CompanyTypeGroup;
}

export enum Action {
  Submit = "Submit",
}

export enum Method {
  Post = "POST",
}

export interface Count {
  TotalCount: number;
  TotaScoreBoardPoint: number;
  Average: string;
}

export interface DatagridItem {
  QueryID: number;
  Color: Color;
  Description: Description;
  Count: number;
  PointValue: number;
  Percentage: string;
  OrderCount: number;
  Order: number;
  Action: Action;
  Method: Method;
  ViewEditURL: string;
  DeleteURL: DeleteURL;
  PostDataStruct: string;  
}

export interface ScoreBoardSecondaryFileterDetails {
  FilterBy: FilterBy;
  Compare: FilterBy;
  FilterLogic: FilterBy;
}

export interface ScoreBoardFileterDetails {
  Object: FilterBy;
  FilterBy: FilterBy;
}

export interface FilterBy {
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

export enum Color {
  Green = "green",
  Red = "red",
}

export enum DeleteURL {
  APIPortal4AdminDeleteRIDDelScoreboardQuery = "/api/portal4/admin/delete/?rID=DelScoreboardQuery",
}

export interface Description {
  Description: string;
  Title: string;
  ScoreBoardID: number;
  Link: string;
  Icon: string;
  ObjectType: string;
}

export interface CompanyTypeGroup {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: Option[];
}
