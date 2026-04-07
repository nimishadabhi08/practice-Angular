import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ConfirmImport } from '../../models/my-password-list/confirm-import.model';
import { ImportSettings } from '../../models/my-password-list/import-settings.model';

@Component({
  selector: 'import-passwords',
  templateUrl: './import-passwords.component.html',
  styleUrls: ['./import-passwords.component.scss']
})
export class ImportPasswordsComponent implements OnInit {
  @ViewChild('importPasswordsModal', { static: true }) public importPasswordsModal: ModalDirective;
  @Output() downloadSampleFileEvent: EventEmitter<void> = new EventEmitter<void>();
  @Output() uploadEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() confirmEvent: EventEmitter<void> = new EventEmitter<void>();
  public settings: ImportSettings;
  public step1: boolean = false;
  public step2: boolean = false;
  public file: any;
  public confirmImport: ConfirmImport;

  constructor() { }

  ngOnInit() {
  }

  show(settings: ImportSettings) {
    this.reset();
    this.settings = settings;

    this.importPasswordsModal.show();
  }

  private reset() {
    this.step1 = true;
    this.step2 = false;
    this.file = null;
    this.confirmImport = null;
  }

  public close() {
    this.importPasswordsModal.hide();
  }

  public downloadSampleFile() {
    this.downloadSampleFileEvent.emit();
  }

  public onUpload(event) {
    const file = event.files[0];
    this.file = event.files[0];
  }

  public upload() {
    this.uploadEvent.emit(this.file);
  }

  public confirm() {
    this.confirmEvent.emit();
  }

}
