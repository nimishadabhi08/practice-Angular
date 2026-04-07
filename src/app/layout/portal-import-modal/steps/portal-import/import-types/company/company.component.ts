import { Component, OnInit, Injector } from '@angular/core';
import { ImportBase } from './../../../../classes/import-base';
import { ImportRequest } from './../../../../../portal-import-modal/models/requests/import-request';
import { AddCollectorParams } from './../../../../services/portal-import.service';
import { KeyValue } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-add-company',
  templateUrl: './company.component.html',
  styleUrls: ['./company.component.scss']
})
export class CompanyComponent extends ImportBase implements OnInit {

  public columns = {
    'Company': { title: 'Company', width: '150px' },
    'CompanyType': { title: 'Company Type', width: '150px' },
    'ContactType': { title: 'Contact Type', width: '150px' },
    'First Name': { title: 'First Name', width: '180px' },
    'Middle Name': { title: 'Middle Name', width: '150px' },
    'Last Name': { title: 'Last Name', width: '150px' },
    'E-mail Address': { title: 'E-mail Address', width: '150px' },
    'Job Title': { title: 'Job Title', width: '150px' },
    'Site': { title: 'Site', width: '150px' },
    'Business Phone': { title: 'Business Phone', width: '150px' },
    'Mobile Phone': { title: 'Mobile Phone', width: '150px' },
    'Company Main Phone': { title: 'Company Main Phone', width: '150px' },
    'Business Street': { title: 'Business Street', width: '150px' },
    'Business Street 2': { title: 'Business Street 2', width: '150px' },
    'Business State': { title: 'Business State', width: '150px' },
    'Business City': { title: 'Business City', width: '150px' },
    'Business Country': { title: 'Business Country', width: '150px' },
    'Business Postal Code': { title: 'Business Postal Code', width: '150px' },
    'Business Fax': { title: 'Business Fax', width: '150px' },
    'Pager': { title: 'Pager', width: '150px' },
    'Web Page': { title: 'Web Page', width: '150px' },
    'Notes': { title: 'Notes', width: '150px' },
    'Engineer': { title: 'Assigned Engineer', width: '150px' },
    'Team': { title: 'Engineering Team', width: '150px' },
    'Manager': { title: 'Manager', width: '150px' },
    'Main Contact': { title: 'Main Contact', width: '150px' },
  };

  constructor(
    _injector: Injector,
    private toastr: ToastrService,
    private translate: TranslateService,
  ) {
    super(_injector);
  }

  ngOnInit() {
    this.importRequest = new ImportRequest('Contacts', null,true);
    this.importLogRequest = new ImportRequest('Contact', null,true);
    this.loadInfo();
    this.getContacts();
    this.fileUploadKey = 'Company';
  }

  
  public downloadAgent(type = '1') {
    const typeName = type === '1' ? 'txt' : 'vbs';
    const request: AddCollectorParams = {
      ClientID: this.company.origin.clientId,
      ContactTypeID: this.contactTypeID,
      SiteID: this.selectedSiteID,
      AgentName: this.agentName,
      txt: typeName,
      NoEmail: this.noEmailValue
    };

    this.blockActions = true;
    this.portalImportService.addCollector(request, this.agentName, typeName, 'AddContactCollector')
    .subscribe((response: any) => {
      if (response && response.Status === false && response.Message) {
        this.toastr.error(response.Message);
      }
      this.blockActions = false;
    },
    (err) => {
      this.toastr.error(this.translate.instant('langErrorDownloadingAgent'));
      this.blockActions = false;
    });
  }

  clearTabData() {
    this.agentName = '';
    this.selectedSiteID = null;
  }

  originalOrder = (a: KeyValue<number,string>, b: KeyValue<number,string>): number => {
    return 0;
  }

}
