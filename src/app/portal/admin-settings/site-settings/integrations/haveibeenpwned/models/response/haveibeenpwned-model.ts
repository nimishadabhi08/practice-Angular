export interface HaveIBeenPwnedModel {
  Title: string;
  Tabs: Tab[];
  AllowNightScans: AllowNightScans,
  NotificationEmail: AllowNightScans,
  APIKey: AllowNightScans
}

export interface Tab {
  Title: string;
  URL: string;
}

export interface AllowNightScans {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}
