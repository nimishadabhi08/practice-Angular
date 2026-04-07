import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
declare let moment: any;

@Component({
  selector: 'interaction-edit',
  templateUrl: './interaction-edit.component.html',
  styleUrls: ['./interaction-edit.component.scss']
})
export class InteractionEditComponent implements OnInit {
  moment = moment;
  @Input() public currentUser: any;
  @Input() public interactions: any[];
  @Input() public dateFormatForMoment: string;
  @Input() public dateFormatForNg2Datetime: string;
  @Input() public userList: any[];
  @Input() public followUpBy: any;
  @Output() public followUpByChange: EventEmitter<any> = new EventEmitter<any>();
  @Input() public followUpDate: any;
  @Output() public followUpDateChange: EventEmitter<any> = new EventEmitter<any>();
  @Input() public note: string;
  @Output() public noteChange: EventEmitter<string> = new EventEmitter<string>();
  @Output() public deleteInteractionEvent: EventEmitter<any> = new EventEmitter<any>();
  @Input() public isAdd: boolean = false;
  @Input() public hiddenFields: any;
  constructor() { }

  ngOnInit() {
  }

  public deleteInteraction(interaction: any) {
    this.deleteInteractionEvent.emit(interaction);
  }

  get followUpName() {
    if (this.userList && this.followUpBy) {
      const followUpUser = this.userList.find(u => u.value === this.followUpBy);
      if (followUpUser) {
        return followUpUser.label;
      }
    }

    return '';
  }

  replaceData(note) {
    const noteStr = note.toString();
    if (noteStr && noteStr.includes("\n"))
      return noteStr.replaceAll("\n", "<br>");
    else if (noteStr)
      return noteStr;
    else
      return '';
  }


  isHiddenField(fieldName) {
    if (this.hiddenFields) {
      return this.hiddenFields.find(f => f.Field === fieldName);
    }
    else {
      return false;
    }
  }

}
