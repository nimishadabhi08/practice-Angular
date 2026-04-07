export interface CompanyDatagridItem {
  Abbreviation: string;
  ClientTypeID: number;
  Latitude: number | null;
  Longitude: number | null;
  address: string | null;
  address2: string | null;
  cTechTel: string | null;
  city: string | null;
  clientid: number;
  clientname: string;
  contactSubmitDate: Date | null;
  contactid: number;
  email: string | null;
  firstname: string | null;
  lastname: string | null;
  middleinitial: string | null;
  slogan: string | null;
  state: string | null;
  status: string | null;
  submitdate: Date;
  techtel: string | null;
  zip: string | null;
}