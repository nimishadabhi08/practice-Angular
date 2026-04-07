export interface EmailAlertModel {
  Message: string;
  Dropdowns?: Dropdown[];
}

export interface Dropdown {
  NotifyFrequencies: NotifyFrequency[];
}

export interface NotifyFrequency {
  FrequencyValue: string;
  FrequencyText: string;
  Selected: boolean;
}
