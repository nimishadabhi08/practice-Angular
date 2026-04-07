import { Component, EventEmitter, Output, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';

@Component({
  selector: 'report-option',
  templateUrl: './report-option.component.html',
  styleUrls: ['./report-option.component.scss']
})
export class ReportOptionModal {
  @ViewChild('reportOptionModal', { static: true }) public reportOptionModal: ModalDirective;
  @Output() printReport: EventEmitter<number> = new EventEmitter<number>();
  @Output() progressBarClose: EventEmitter<number> = new EventEmitter<number>();
  reportoption: any;

  show() {
    this.reportOptionModal.show();
  }


  hide() {
    this.reportOptionModal.hide();
  }

  onPrintReport() {
    this.printReport.emit(this.reportoption);
  }

  hidePrintReport() {
    this.reportOptionModal.hide();
    this.progressBarClose.emit(this.reportoption);
  }
}
