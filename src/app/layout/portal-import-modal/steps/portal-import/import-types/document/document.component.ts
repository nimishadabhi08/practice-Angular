import { Component, OnInit, Injector } from '@angular/core';
import { ImportBase } from './../../../../classes/import-base';
import { ImportRequest } from './../../../../../portal-import-modal/models/requests/import-request';

@Component({
  selector: 'app-document',
  templateUrl: './../../../../common-templates/simple-import.component.html',
  styleUrls: ['./document.component.scss']
})
export class DocumentComponent extends ImportBase implements OnInit {

  public columns = {
    'Company': { title: 'Company', width: '100px' },
    'Description': { title: 'Description', width: '100px' },
    'DocumentBody': { title: 'Document Body', width: '100px' },
    'DocumentName': { title: 'Document Name', width: '150px' },
    'DocumentType': { title: 'Document Type', width: '180px' },
    'URL': { title: 'URL', width: '100px' }
  };

  constructor(_injector: Injector) {
    super(_injector);
  }

  ngOnInit() {
    this.importRequest = new ImportRequest('Documents', null,true);
    this.loadInfo();
    this.fileUploadKey = 'Document';
  }

}