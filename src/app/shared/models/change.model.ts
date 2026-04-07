export interface Change {
  ChangeID: string;
  SubmitDate: Date;
  SubmitTime: Date;
  UserTimezoneSubmitDateTime: Date;
  UserID: string;
  UserName: string;
  FieldName: string;
  OldValue: string;
  NewValue: string;
}