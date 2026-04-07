export class NotesVM {
  // constructor(customerID: string, deleted: boolean, endDate: string, fullName: string, globalNoteID: number,
  //   notes: string, startDate: string, title: string, userID: number, mod_date: string
  // ) {
  //   this.customerID = customerID;
  //   this.deleted = deleted;
  //   this.endDate = endDate;
  //   this.fullName = fullName;
  //   this.globalNoteID = globalNoteID;
  //   this.notes = notes;
  //   this.startDate = startDate;
  //   this.title = title;
  //   this.userID = userID;
  //   this.mod_date = mod_date;
  // }

  public CustomerID: string;
  public Deleted: boolean;
  public EndDate: Date;
  public FullName: string;
  public GlobalNoteID: number;
  public Notes: string;
  public StartDate: Date;
  public Title: string;
  public UserID: number;
  public mod_date: string;
  public NoteBit: boolean;
  public UserType: string;
}

export class Notes {
  public id: number;
  public Title: string;
  public EndDate: string;
  public StartDate: string;
  public GlobalNote: string;
  public NoteBit: boolean;
  public UserType: string;
}
