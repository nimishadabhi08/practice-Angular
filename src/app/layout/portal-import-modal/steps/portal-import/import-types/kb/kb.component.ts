import { Component, OnInit, Injector } from '@angular/core';
import { ImportBase } from './../../../../classes/import-base';
import { ImportRequest } from './../../../../../portal-import-modal/models/requests/import-request';

@Component({
  selector: 'app-kb',
  templateUrl: './kb.component.html',
  styleUrls: ['./kb.component.scss']
})
export class KbComponent extends ImportBase implements OnInit {

  public columns = {
    'Description': { title: 'Description', width: '100px' },
    'KBCategory': { title: 'KB Category', width: '100px' },
    'KBName': { title: 'KB Name', width: '100px' },
    'KBSubCategory': { title: 'KB Sub Category', width: '150px' },
    'URI-Path': { title: 'URI-Path', width: '180px' }
  };

  constructor(_injector: Injector) {
    super(_injector);
  }

  ngOnInit() {
    this.importRequest = new ImportRequest('KBs', null,true);
    this.loadInfo();
    this.fileUploadKey = 'KB';
  }

  goToV3() {    
    window.open(`${this.appConfig.config.rootURL}/portal3/#ajax-import/?rID=Import-KBs&ClientID=&RDM=123456`, '_blank');
  }

}