import { Component, Input, OnInit } from '@angular/core';
import { AccountDatagridItem } from '../../../../shared/models/account-datagrid-item';

@Component({
  selector: 'pdf-related-accounts',
  templateUrl: './pdf-related-accounts.component.html',
  styleUrls: ['./pdf-related-accounts.component.scss']
})
export class PdfRelatedAccountsComponent implements OnInit {
  @Input() relatedAccounts: AccountDatagridItem[];

  constructor() { }

  ngOnInit() {
  }

}
