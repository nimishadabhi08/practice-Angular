import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';

@Component({
  selector: 'display-passwords-unmasked',
  templateUrl: './display-passwords-unmasked.component.html',
  styleUrls: ['./display-passwords-unmasked.component.scss']
})
export class DisplayPasswordsUnmaskedComponent implements OnInit {
  @ViewChild('modal', { static: true }) public modal: ModalDirective;
  @Output() startPrintingEvent: EventEmitter<boolean> = new EventEmitter<boolean>();

  constructor() { }

  ngOnInit() {
  }

  public close() {
    this.modal.hide();
  }

  public startPrinting(printUnmasked: boolean) {
    this.startPrintingEvent.emit(printUnmasked);
  }

  public show() {
    this.modal.show();
  }

}
