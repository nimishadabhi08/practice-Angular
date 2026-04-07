export interface ExternalLinksModel {
  Title: string;
  Count: number;
  Links: Link[];
}

export interface Link {
  MenuItem: string;
  Link: string;
  Order: string;
  LinkTarget?: string;
  LinkOrder?: string;
}
