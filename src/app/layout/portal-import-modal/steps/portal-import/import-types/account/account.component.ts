import { Component, OnInit, Injector } from '@angular/core';
import { ImportRequest } from '../../../../models/requests/import-request';
import { ImportBase } from './../../../../classes/import-base';

@Component({
  selector: 'app-account',
  templateUrl: './../../../../common-templates/simple-import.component.html',
  styleUrls: ['./account.component.scss']
})
export class AccountComponent extends ImportBase implements OnInit {

  public columns = {
    'Company': { title: 'Company', width: '150px' },
    'AccountName': { title: 'Account Name', width: '150px' },
    'EmailAddress': { title: 'Email Address', width: '200px' },
    'AccountType': { title: 'Account Type', width: '150px' },
    'Representativ': { title: 'Representative', width: '150px' },
    'WebSite': { title: 'Website', width: '180px' },
    'Address': { title: 'Address', width: '100px' },
    'City': { title: 'City', width: '100px' },
    'State': { title: 'State', width: '100px' },
    'Zip': { title: 'Zip', width: '100px' },
    'AccountNumber': { title: 'Account Number', width: '150px' },
    'Expires': { title: 'Expires', width: '100px' },
    'TechTelephone': { title: 'Tech Telephone', width: '150px' },
    'SalesTelephone': { title: 'Sales Telephone', width: '150px' },
    'UserName': { title: 'Username', width: '150px' },
    'Password': { title: 'Password', width: '150px' },
    'Description': { title: 'Description', width: '120px' },
  };

  constructor(_injector: Injector) {
    super(_injector);
  }

  ngOnInit() {
    this.importRequest = new ImportRequest('Accounts', null,true);
    this.loadInfo();
    this.fileUploadKey = 'Account';
  }

}
