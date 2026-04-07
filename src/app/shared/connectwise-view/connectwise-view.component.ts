import { Component, Input, OnInit } from '@angular/core';
import { JSONINFOConnectWise } from '../models/connectwise-info.model';
declare let moment: any;

@Component({
  selector: 'connectwise-view',
  templateUrl: './connectwise-view.component.html',
  styleUrls: ['./connectwise-view.component.scss']
})
export class ConnectwiseViewComponent implements OnInit {
  moment = moment;
  @Input() public connectWiseInfo: JSONINFOConnectWise;
  @Input() public dateFormatForMoment: string;

  constructor() { }

  ngOnInit() {
  }

}
