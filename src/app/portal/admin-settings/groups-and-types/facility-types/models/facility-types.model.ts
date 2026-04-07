export interface FacilityTypesModel {
  Title: string;
  Error: string;
  Count: number;
  FacilityTypes: FacilityType[];
}

export interface FacilityType {
  TypeID?: string;
  Type?: string;
  Description?: string;
  ClassID?: string;
  ClassName?: string;
  FacilityTypeID?: number;
  FacilityType?: string;
}
