import { Component, OnInit, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import htmldiff from '../../../assets/script/htmldiff.js';

@Component({
  selector: 'compare-changes',
  templateUrl: './compare-changes.component.html',
  styleUrls: ['./compare-changes.component.scss']
})
export class CompareChangesComponent implements OnInit {
  @ViewChild('compareChangeModal', { static: true }) public compareChangeModal: ModalDirective;
  oldValue: any;
  newValue: any;
  diff: any;
  constructor() { }

  ngOnInit(): void {
  }
  show(object, diff) {
    this.oldValue = object.OldValue;
    this.newValue = object.NewValue;;
    this.diff = diff;
    this.compareChangeModal.show();
  }

  public onHide() {
    this.compareChangeModal.hide();
  }

  
}
