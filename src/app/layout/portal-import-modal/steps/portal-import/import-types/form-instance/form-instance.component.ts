import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { ImportBase } from './../../../../classes/import-base';
import { ImportRequest } from './../../../../../portal-import-modal/models/requests/import-request';
import { ImportFormsComponent } from '../../../../../../shared/import-forms/import-forms.component';

@Component({
  selector: 'app-form-instance',
  templateUrl: './form-instance.component.html',
  styleUrls: ['./form-instance.component.scss']
})
export class FormInstanceComponent extends ImportBase implements OnInit {

  @ViewChild('importFormsModal', { static: true }) importFormsModal: ImportFormsComponent;

  constructor(_injector: Injector) {
    super(_injector);
  }

  ngOnInit() {
    this.importFormsModal.loadImport();
  }

}
