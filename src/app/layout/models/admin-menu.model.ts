export interface AdminMenuModel {
  Text: string;
  Icon: string;
  Link: string;
  Visible: boolean;
  MenuItems: MenuItem[];
}

export interface MenuItem {
  Text: string;
  Icon: string;
  Link: string;
  Description?: string;
  MenuItems?: MenuItem[];
}
