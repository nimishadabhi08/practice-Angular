export interface NotificationsModel {
    ItemType:   string;
    ItemID:     number;
    Count:      number;
    Success:    boolean;
    Message:    string;
    NotifyList: NotifyList[];
}

export interface NotifyList {
    FormNotificationID: string;
    GroupID:            string;
    ContactID:          string;
    NotifyName:         string;
}