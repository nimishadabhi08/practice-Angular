import { Component, OnInit, Injector } from '@angular/core';
import { ImportBase } from './../../../../classes/import-base';
import { ImportRequest } from './../../../../../portal-import-modal/models/requests/import-request';
import { AddCollectorParams } from './../../../../services/portal-import.service';
import { KeyValue } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.scss']
})
export class ContactComponent extends ImportBase implements OnInit {

  public columns = {
    'Company': { title: 'Company', width: '100px' },
    'CompanyType': { title: 'Company Type', width: '100px' },
    'First Name': { title: 'Name', width: '180px' },
    'E-mail Address': { title: 'E-mail Address', width: '150px' },
    'ContactType': { title: 'Contact Type', width: '100px' },
    'Job Title': { title: 'Job Title', width: '100px' }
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
    this.fileUploadKey = 'Contact';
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