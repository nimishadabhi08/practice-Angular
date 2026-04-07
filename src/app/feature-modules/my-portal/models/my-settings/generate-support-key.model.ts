export interface GenerateSupportKeyModel {
    Error:       string;
    SupportCode: string;
    SupportCode2: string;
    SupportKeys: SupportKey[];
}

export interface SupportKey {
    Active:                boolean;
    TicketID:              string;
    TicketNumber:          string;
    SupportKey:            string;
    DateActivated:         string;
    LogCount:              number;
}
