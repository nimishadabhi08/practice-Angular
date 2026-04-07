import { Component, Input, OnInit } from '@angular/core';
import { ContactDatagridItem } from '../../../../shared/models/contact-datagrid-item';

@Component({
  selector: 'pdf-related-contacts',
  templateUrl: './pdf-related-contacts.component.html',
  styleUrls: ['./pdf-related-contacts.component.scss']
})
export class PdfRelatedContactsComponent implements OnInit {
  @Input() relatedContacts: ContactDatagridItem[];

  constructor() { }

  ngOnInit() {
  }

}
