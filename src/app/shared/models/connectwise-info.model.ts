export interface JSONINFOConnectWise {
  additions: Addition[];
}

export interface Addition {
  id: number;
  product: Product;
  quantity: number;
  lessIncluded: number;
  unitPrice: number;
  unitCost: number;
  billCustomer: string;
  effectiveDate: Date;
  taxableFlag: boolean;
  invoiceDescription: string;
  purchaseItemFlag: boolean;
  specialOrderFlag: boolean;
  agreementId: number;
  description: string;
  billedQuantity: number;
  uom: string;
  extPrice: number;
  extCost: number;
  sequenceNumber: number;
  margin: number;
  prorateCost: number;
  proratePrice: number;
  extendedProrateCost: number;
  extendedProratePrice: number;
  prorateCurrentPeriodFlag: boolean;
  agreementStatus: string;
  _info: AdditionInfo;
}

export interface AdditionInfo {
  lastUpdated: Date;
  updatedBy: string;
}

export interface Product {
  id: number;
  identifier: string;
  _info: ProductInfo;
}

export interface ProductInfo {
  catalog_href: string;
}