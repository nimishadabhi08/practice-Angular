import { Component, OnInit, Injector } from '@angular/core';
import { ImportBase } from './../../../../classes/import-base';
import { ImportRequest } from './../../../../../portal-import-modal/models/requests/import-request';

@Component({
  selector: 'app-facility',
  templateUrl: './../../../../common-templates/simple-import.component.html',
  styleUrls: ['./facility.component.scss']
})
export class FacilityComponent extends ImportBase implements OnInit {

  public columns = {
    'Address1': { title: 'Address1', width: '100px' },
    'Address2': { title: 'Address2', width: '100px' },
    'City': { title: 'City', width: '150px' },
    'CompanyName': { title: 'Company Name', width: '180px' },
    'Contact': { title: 'Contact', width: '100px' },
    'Description': { title: 'Description', width: '100px' },
    'FacilityName': { title: 'Facility Name', width: '100px' },
    'FacilityType': { title: 'Facility Type', width: '100px' },
    'Fax': { title: 'Fax', width: '100px' },
    'NumberOfUsers': { title: 'Number Of Users', width: '100px' },
    'Site': { title: 'Site', width: '100px' },
    'State': { title: 'State', width: '100px' },
    'Telephone': { title: 'Telephone', width: '100px' },
    'Zip': { title: 'Zip', width: '100px' }
  };

  constructor(_injector: Injector) {
    super(_injector);
  }

  ngOnInit() {
    this.importRequest = new ImportRequest('Facilities', null,true);
    this.loadInfo();
    this.fileUploadKey = 'Facility';
  }

}