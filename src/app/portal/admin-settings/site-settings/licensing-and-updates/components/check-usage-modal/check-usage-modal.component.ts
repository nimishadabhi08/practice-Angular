import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { CheckUsageModel } from '../../models/response/check-usage.modal';

@Component({
  selector: 'check-usage-modal',
  templateUrl: './check-usage-modal.component.html',
  styleUrls: ['../../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class CheckUsageModal implements OnInit {
  @ViewChild('modal', { static: true }) public modal: ModalDirective;
  public checkUsageInfo: CheckUsageModel;

  constructor() { }

  ngOnInit() {
  }

  public show(checkUsageInfo: CheckUsageModel) {
    this.checkUsageInfo = {...checkUsageInfo};
    this.modal.show();
  }

  public close() {
    this.modal.hide();
  }

}
