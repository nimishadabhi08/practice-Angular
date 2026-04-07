export interface ReportInfo {
  Success: boolean;
  Message: string;
  SavedReports: SavedReport[];
  Title: string;
  ReportName: DisplayOutOfService;
  ReportDescription: DisplayOutOfService;
  ReportCategory: ReportOption;
  ReportClass: ReportOption;
  DisplayOutOfService: DisplayOutOfService;
  ShowInViewPoints: Checkbox;
  SaveReport: DisplayOutOfService;
  Dropdowns: Dropdown[];
}

export interface SavedReport {
  DisplayOutOfService: boolean;
  ShowInViewPoints: boolean;
  ReportCategory: string;
  ReportClass: string;
  ReportCreatedBy: string;
  ReportDescription: string;
  ReportID: number;
  ReportName: string;
  ReportResultColumns: string;
}

export interface DisplayOutOfService {
  Type: string;
  Title: string;
  Name: string;
  Value?: number | boolean;
  Text: string;
  Note: string;
  Display: boolean;
  Placeholder?: string;
  Maxlength?: number;
}

export interface Checkbox {
  Type: string;
  Title: string;
  Name: string;
  Value?: number | boolean;
  Text: string;
  Note: string;
  Display: boolean;
  Placeholder?: string;
  Maxlength?: number;
}

export interface Dropdown {
  PortalObjects?: PortalEntity[];
  PortalEntities?: PortalEntity[];
  PortalTypes?: PortalEntity[];
  PortalActivities?: PortalEntity[];
  PortalWMI?: PortalEntity[];
}

export interface PortalEntity {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface ReportOption {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface Option {
  RadioOptions: PortalEntity[];
}
