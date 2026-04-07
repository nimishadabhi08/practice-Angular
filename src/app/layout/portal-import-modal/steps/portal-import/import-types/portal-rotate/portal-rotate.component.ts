import { KeyValue } from '@angular/common';
import { Component, Injector, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { ImportBase } from '../../../../classes/import-base';
import { ImportRequest } from '../../../../models/requests/import-request';
import { AddCollectorParams, PortalImportService } from '../../../../services/portal-import.service';

@Component({
  selector: 'app-portal-rotate',
  templateUrl: './portal-rotate.component.html',
  styleUrls: ['./portal-rotate.component.scss']
})
export class PortalRotateComponent extends ImportBase implements OnInit {
  PasswordPolicy: any;
  contactsAccounts: any = [];
  contactsAccountsID: any;
  PasswordPolicys = [{ id: 'Standard', text: 'Standard (Random Mix of Characters)' },
    { id: 'PassPhrases', text: 'Passphrase (Multiple Words or Phrase)' }  ];

  constructor(
    _injector: Injector,
    private toastr: ToastrService,
    private _portalImportService: PortalImportService
  ) {
    super(_injector);
  }

  ngOnInit() {
    this.clearTabData();
    if (localStorage.getItem("boolKeyField") != null) {
      if (localStorage.getItem("boolKeyField") == "true") {
        this.boolKeyField = true;
      }
    }
    this.PasswordPolicy = this.PasswordPolicys[0].id;
    this.getContactsAccounts();
  }
 
  clearTabData() {
    this.agentName = '';
    this.selectedSiteID = null;
  }

  originalOrder = (a: KeyValue<number, string>, b: KeyValue<number, string>): number => {
    return 0;
  }

  public downloadAgent(type = '1') {
    this.isLoading = true;
    const typeName = type === '1' ? 'txt' : 'vbs';

    const request = {
      ClientID: this.company.origin.clientId,
      TypeName: this.getTypeName(),
      TypeID: this.contactsAccountsID,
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
      PasswordPolicy: this.PasswordPolicy
    };

    this.blockActions = true;
    this.portalImportService.addPortalRotateCollector(request, this.agentName, typeName, 'AddADPasswordSyncCollector')
      .subscribe((response: any) => {
        this.isLoading = false;
        if (response && response.Status === false && response.Message) {
          this.toastr.error(response.Message);
        }
        this.blockActions = false;
      },
        (err) => {
          this.toastr.error(err);
          this.blockActions = false;
          this.isLoading = false;
        });
  }

  public getContactsAccounts() {
    this.blockActions = true;
    this.portalImportService.getContactsAccounts()
      .subscribe(response => {
        response.sort(this.sortContactAccount);
        this.contactsAccounts = response.map(v => ({
          id: v.TypeID,
          text: v.TypeName
        }));
        this.contactsAccountsID = this.contactsAccounts[0] && this.contactsAccounts[0].id;
        this.blockActions = false;
      });

  }

  getTypeName() {
    if (this.contactsAccountsID)
      var findContactsAccounts = this.contactsAccounts.find((contactAccount) => contactAccount.id == this.contactsAccountsID);
    if (findContactsAccounts)
      return findContactsAccounts.text;
  }

  checkDownloadValidation() {
    if (this.selectedSiteID && this.company && this.agentName)
      return false;
    else
      return true;
  }

  sortContactAccount(a, b) {
    if (a.OrderPriority !== b.OrderPriority) {
      return a.OrderPriority - b.OrderPriority;
    } else {
      return a.TypeName.localeCompare(b.TypeName);
    }
  }
}
