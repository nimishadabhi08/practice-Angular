export interface GoogleCompanyLookup {
  API: string;
  Success: boolean;
  Status: string;
  Message: string;
  PageToken: string;
  Addresses: Address[];
  Response: string;
}

export interface Address {
  Name: string;
  Address: string;
  Address2: string;
  City: string;
  State: string;
  PostalCode: string;
  CountryID: string;
  Country: string;
  Telephone: string;
  MapURL: string;
  Latitude: number;
  Longitude: number;
}
