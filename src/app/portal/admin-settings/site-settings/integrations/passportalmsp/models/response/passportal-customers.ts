export interface PassPortalCustomersRaw {
  status: boolean;
  limit: number;
  results: { [key: string]: PassPortalCustomer };
  Status: boolean,
  Message: string;
}

export interface PassPortalCustomer {
  id: string;
  state_id: string;
  name: string; 
  ad: string;
  phone: null | string;
  email: null | string;
  isVault: boolean;
  login_enabled: boolean | null;
  is_company_vault: boolean;
}
