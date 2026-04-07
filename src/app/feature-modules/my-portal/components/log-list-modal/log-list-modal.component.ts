import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { LogDetailsModel } from '../../models/my-settings/log-details.model';

@Component({
  selector: 'log-list-modal',
  templateUrl: './log-list-modal.component.html',
  styleUrls: ['../../../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class LogListModal implements OnInit {
  @ViewChild('logListModal', { static: true }) public logListModal: ModalDirective;
  logList: LogDetailsModel;

  constructor() { }

  ngOnInit() {  
  }

  public show(logList: LogDetailsModel) {  
    this.logList = { ...logList };
    this.logListModal.show();
  }

  public close() {
    this.logListModal.hide();
  }

}
