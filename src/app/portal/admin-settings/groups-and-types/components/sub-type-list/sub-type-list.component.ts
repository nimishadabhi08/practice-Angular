import { Component, OnInit, ViewEncapsulation, Input, Output, EventEmitter } from '@angular/core';
import { SubTypeModel } from '../../agreement-types/models/sub-type.model';

@Component({
  selector: 'sub-type-list',
  templateUrl: './sub-type-list.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class SubTypeListComponent implements OnInit {
  @Input() headers: string[];
  @Input() subTypes: SubTypeModel[];
  @Output() editSubType = new EventEmitter();
  @Output() deleteSubType = new EventEmitter();

  constructor() { }

  ngOnInit() {
  }

}
