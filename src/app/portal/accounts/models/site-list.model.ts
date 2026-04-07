export interface SiteListModel {
  Sites: Site[];
}

export interface Site {
  SiteID: string;
  Name: string;
  Selected: boolean;
}
