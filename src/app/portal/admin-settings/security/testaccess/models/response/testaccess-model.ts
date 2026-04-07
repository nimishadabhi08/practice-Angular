export interface Client {
  ClientID: string;
  ClientName: string;
  Selected: boolean;
}

export interface Dropdown {
  Clients: Client[];
}

export interface User {
  UserID: number;
  UserFullName: string;
}

export interface TestAccessModel {
  Title: string;
  Dropdowns: Dropdown[];
  Users: User[];
}
