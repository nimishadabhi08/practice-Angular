import { Component, OnInit, Injector } from '@angular/core';
import { ImportBase } from './../../../../classes/import-base';
import { ImportRequest } from './../../../../../portal-import-modal/models/requests/import-request';

@Component({
  selector: 'app-agreement',
  templateUrl: './../../../../common-templates/simple-import.component.html',
  styleUrls: ['./agreement.component.scss']
})
export class AgreementComponent extends ImportBase implements OnInit {

  public columns = {
    'AgreementName': { title: 'Agreement Name', width: '100px' },
    'AgreementSubType': { title: 'Agreement Sub Type', width: '130px' },
    'AgreementType': { title: 'Agreement Type', width: '100px' },
    'Company': { title: 'Company', width: '150px' },
    'Count': { title: 'Count', width: '180px' },
    'DateExpires': { title: 'Date Expires', width: '100px' },
    'DateIssued': { title: 'Date Issued', width: '100px' },
    'Description': { title: 'Description', width: '100px' },
    'InstallDate': { title: 'Install Date', width: '100px' },
    'Notes': { title: 'Notes', width: '100px' },
    'SerialNumber': { title: 'Serial Number', width: '100px' },
    'Vendor': { title: 'Vendor', width: '100px' }
  };

  constructor(_injector: Injector) {
    super(_injector);
  }

  ngOnInit() {
    this.importRequest = new ImportRequest('Agreements', null,true);
    this.loadInfo();
    this.fileUploadKey = 'Agreement';
  }

}
