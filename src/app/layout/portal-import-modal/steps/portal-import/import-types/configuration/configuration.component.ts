import { Component, OnInit, Injector } from '@angular/core';
import { ImportBase } from './../../../../classes/import-base';
import { ImportRequest } from './../../../../../portal-import-modal/models/requests/import-request';

@Component({
  selector: 'app-configuration',
  templateUrl: './../../../../common-templates/simple-import.component.html',
  styleUrls: ['./configuration.component.scss']
})
export class ConfigurationComponent extends ImportBase implements OnInit {

  public columns = {
    'Company': { title: 'Company', width: '100px' },
    'DeviceName': { title: 'Device Name', width: '100px' },
    'ConfigItemName': { title: 'Config Item Name', width: '100px' },
    'ConfigItemType': { title: 'ConfigItem Type', width: '100px' },
    'Description': { title: 'Description', width: '150px' },
    'Path': { title: 'Path', width: '180px' },
    'Notes': { title: 'Notes', width: '180px' }
  };

  constructor(_injector: Injector) {
    super(_injector);
  }

  ngOnInit() {
    this.importRequest = new ImportRequest('Configurations', null,true);
    this.loadInfo();
    this.fileUploadKey = 'Configuration';
  }

}