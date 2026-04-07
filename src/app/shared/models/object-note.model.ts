export interface ObjectNote {
  NoteID: number;
  Name: string;
  SubmitDate: Date;
  Description: string;
  IsHTML: boolean;
  Notes: string;
  CanBeDeleted: boolean;
  CanBeChanged: boolean;
}