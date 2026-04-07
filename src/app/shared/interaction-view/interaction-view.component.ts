import { Component, Input, OnInit } from '@angular/core';
import {Utilities} from '../../services/utilities';
declare let moment: any;

@Component({
  selector: 'interaction-view',
  templateUrl: './interaction-view.component.html',
  styleUrls: ['./interaction-view.component.scss']
})
export class InteractionViewComponent implements OnInit {
  moment = moment;
  @Input() public interactions: any[];
  @Input() public dateFormatForMoment: string;
  @Input() public followupByName: string;
  @Input() public followupByDate: Date;

  constructor(private utilities: Utilities) { }

  ngOnInit() {
  }

  copyToClipboard(event: MouseEvent) {
    this.utilities.checkIfNothingSelectedElseCopyToClipboard(event);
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
}
