export interface GeneralItem {
  value: string | Date | number;
  title: string;
  icon: string;
  isDate?: boolean;
  isExpire?: boolean;
  isAddress?: boolean;
  isPhone?: boolean;
  address?: Address;
  ext?: string;
}

export interface Address {
  address1: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  countryidiso3?: string;
}
