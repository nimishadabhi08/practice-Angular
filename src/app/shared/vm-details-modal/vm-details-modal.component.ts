import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { BsModalService, ModalDirective } from 'ngx-bootstrap/modal';
import { VMType } from '../models/enums/vm-type.enum';

@Component({
  selector: 'vm-details-modal',
  templateUrl: './vm-details-modal.component.html',
  styleUrls: ['./vm-details-modal.component.scss']
})
export class VmDetailsModal implements OnInit {
  @ViewChild('vmDetailsModal', { static: true }) public modal: ModalDirective;
  vmType = VMType;
  data: any[];
  record: any;

  @Output() optionClick = new EventEmitter();

  constructor(public bsModal: BsModalService) { }

  ngOnInit() {
  }

  public show(record: any, data: any): void {
    this.data = data;
    this.record = record;
    this.modal.show();
  }

  public close(): void {
    this.modal.hide();
  }

  public onOptionClick(row: any) {
    const vCenterServer = this.data.find(d => d.Property === VMType.vCenterServer);
    this.optionClick.emit({ ...row, ClientID: this.record.ClientID, vCenterServer: vCenterServer.Value });
  }
}
