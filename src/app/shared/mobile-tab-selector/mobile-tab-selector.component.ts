import { Component, Input, OnInit } from '@angular/core';
import { Utilities } from '../../services/utilities';
import { Tab } from '../models/tab.model';

@Component({
  selector: 'mobile-tab-selector',
  templateUrl: './mobile-tab-selector.component.html',
  styleUrls: ['./mobile-tab-selector.component.scss']
})
export class MobileTabSelectorComponent implements OnInit {
  @Input() tabs: Tab[];
  @Input() templateTabs: Tab[];
  @Input() isDetailTab: boolean = false;
  @Input() contactGroupDisplay: boolean = false;
  @Input() type = '';
  constructor(
    public utilities: Utilities
  ) { }

  ngOnInit() {
    if (this.isDetailTab) {
        this.tabs = JSON.parse(JSON.stringify(this.tabs));
        this.tabs.unshift({
          TabName: "General",
          Count: 0,
          HideEmptyFields: false,
          TabType: "",
          TabID: 0
        });
    }
  }
}
