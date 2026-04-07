import { Component, OnInit, Injector } from '@angular/core';
import { ImportBase } from './../../../../classes/import-base';
import { ImportRequest } from './../../../../../portal-import-modal/models/requests/import-request';
import { KeyValue } from '@angular/common';

@Component({
  selector: 'app-credentials-import',
  templateUrl: './../../../../common-templates/simple-import.component.html',
  styleUrls: ['./credentials.component.scss']
})
export class CredentialsComponent extends ImportBase implements OnInit {

  public columns = {
    'Company': { title: 'Company', width: '100px' },
    'ItemType': { title: 'Item Type', width: '100px' },
    'ItemName': { title: 'Item Name', width: '150px' },
    'Credential Type': { title: 'Credential Type', width: '180px' },
    'Description': { title: 'Description', width: '100px' },
    'URL': { title: 'URL', width: '100px' },
    'Username': { title: 'UserName', width: '100px' },
    'Password': { title: 'Password', width: '100px' }
  };

  constructor(_injector: Injector) {
    super(_injector);
  }

  ngOnInit() {
    this.importRequest = new ImportRequest('Credentials', null,true);
    this.loadInfo();
    this.fileUploadKey = 'Credentials';
  }

  originalOrder = (a: KeyValue<number,string>, b: KeyValue<number,string>): number => {
    return 0;
  }

}
