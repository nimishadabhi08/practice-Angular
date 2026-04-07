import { Component, OnInit, Injector } from '@angular/core';
import { ImportBase } from './../../../../classes/import-base';
import { ImportRequest } from './../../../../../portal-import-modal/models/requests/import-request';
import { KeyValue } from '@angular/common';
import { AddCollectorParams } from '../../../../services/portal-import.service';
import { ToastrService } from 'ngx-toastr';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-ad-credentials-import',
  templateUrl: './ad-credentials.component.html',
  styleUrls: ['./ad-credentials.component.scss']
})
export class ADCredentialsComponent extends ImportBase implements OnInit {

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

  constructor(
    _injector: Injector,
    private toastr: ToastrService,
  ) {
    super(_injector);
  }

  ngOnInit() {

    if (localStorage.getItem("boolKeyField") != null) {
      if (localStorage.getItem("boolKeyField") == "true") {
        this.boolKeyField = true;
      }
    }

    this.importRequest = new ImportRequest('ADCredentials', null, true);
    this.getContacts();
    this.getAccountTypes();
    this.loadInfo();
    this.fileUploadKey = 'ADCredentials';


  }

  public downloadAgent(type = '1') {
    const typeName = type === '1' ? 'txt' : 'ps1';

    const request: AddCollectorParams = {
      ClientID: this.company.origin.clientId,
      ContactTypeID: this.contactTypeID,
      AccountTypeID: this.accountTypeID,
      SiteID: this.selectedSiteID,
      AgentName: this.agentName,
      txt: typeName,
      NoEmail: this.noEmailValue,
      ExcludeUserNames: this.excludeUserNames,
      ExcludeEmailAddresses: this.excludeEmails,
      DistinguishedName: this.distinguishedName,
      DefaultPasswordType: this.defaultPasswordType,
      UpdateContactTypeForExistingContact: this.updateContactTypeForExistingContactValue,
      UpdateAccountTypeForExistingAccount: this.updateAccountTypeForExistingAccountValue,
      EncryptionKey: this.encryptionKey,
      ServiceAccontDistinguishedName: this.serviceAccountDistinguishedName,
    };

    this.blockActions = true;
    this.portalImportService.addADSyncCollector(request, this.agentName, typeName, 'AddADPasswordSyncCollector')
      .subscribe((response: any) => {
        if (response && response.Status === false && response.Message) {
          this.toastr.error(response.Message);
        }
        this.blockActions = false;
      },
      (err) => {
        this.toastr.error(err);
        this.blockActions = false;
      });
  }

  downloadUninstallScript() {
    this.portalImportService.downloadADSyncUninstallAgent().subscribe(response => {
      if (response && response.Status === false && response.Message) {
        this.toastr.error(response.Message);
      }
    },
    (err) => {
      this.toastr.error(err);
    })
  }

  clearTabData() {
    this.agentName = '';
    this.selectedSiteID = null;
  }

  originalOrder = (a: KeyValue<number, string>, b: KeyValue<number, string>): number => {
    return 0;
  }

}
