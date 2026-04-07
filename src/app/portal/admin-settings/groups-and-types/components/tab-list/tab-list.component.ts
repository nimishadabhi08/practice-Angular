import { Component, OnInit, ViewEncapsulation, Input, Output, EventEmitter } from '@angular/core';
import { Tab } from '../../account-types/models/response/tabs.model';

@Component({
  selector: 'tab-list',
  templateUrl: './tab-list.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class TabListComponent implements OnInit {
  @Input() headers: string[];
  @Input() types: any[];
  @Output() public submit = new EventEmitter();

  constructor() { }

  ngOnInit() {
  }

  public submitTab(tab: Tab, typeID: number) {
    this.submit.emit({ItemTypeID: typeID, TabName: tab.TabName, Hide: tab.Checked ? true : false});
  }

}
