import { Component, OnInit, ViewEncapsulation, Input, Output, EventEmitter } from '@angular/core';
import { Type } from '../../account-types/models/type.model';

@Component({
  selector: 'type-list',
  templateUrl: './type-list.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class TypeListComponent implements OnInit {
  @Input() headers: string[];
  @Input() types: Type[];
  @Input() icon: string;
  @Input() allowDeleting: boolean = true;
  @Output() editType = new EventEmitter();
  @Output() deleteType = new EventEmitter();

  constructor() { }

  ngOnInit() {
  }


  getIcon(icon) {
    if (icon.indexOf("fa ") > -1 || icon.indexOf("fas ") > -1 || icon.indexOf("far ") > -1) {
      return this.getIconFAS(icon);
    } else {
      return "fas " + this.getIconFAS(icon);
    }
  }

  getIconFAS(icon) {
    return icon.replace('fa ', 'fas ');
  }
}
