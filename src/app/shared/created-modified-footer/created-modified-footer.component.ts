import { Component, Input, OnInit } from '@angular/core';
declare let moment: any;

@Component({
  selector: 'created-modified-footer',
  templateUrl: './created-modified-footer.component.html',
  styleUrls: ['./created-modified-footer.component.scss']
})
export class CreatedModifiedFooterComponent implements OnInit {
  moment = moment;
  @Input() dateFormatForMoment: string;
  @Input() creatorName: string;
  @Input() creationDateTime: string;

  @Input() modifierName: string;
  @Input() modificationDateTime: string;

  constructor() { }

  ngOnInit() {
  }

}
