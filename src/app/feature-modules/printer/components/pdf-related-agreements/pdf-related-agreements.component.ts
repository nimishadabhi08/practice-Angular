import { Component, OnInit, Input } from '@angular/core';
import { AgreementDatagridItem } from '../../../../shared/models/agreement-datagrid-item';

@Component({
  selector: 'pdf-related-agreements',
  templateUrl: './pdf-related-agreements.component.html',
  styleUrls: ['./pdf-related-agreements.component.scss']
})
export class PdfRelatedAgreementsComponent implements OnInit {
  @Input() relatedAgreements: AgreementDatagridItem[];

  constructor() { }

  ngOnInit() {
  }

}
