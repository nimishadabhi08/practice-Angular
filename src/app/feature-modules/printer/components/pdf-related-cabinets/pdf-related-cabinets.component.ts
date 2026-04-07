import { Component, Input, OnInit } from '@angular/core';
import { CabinetDatagridItem } from '../../../../shared/models/cabinet-datagrid-item';

@Component({
  selector: 'pdf-related-cabinets',
  templateUrl: './pdf-related-cabinets.component.html',
  styleUrls: ['./pdf-related-cabinets.component.scss']
})
export class PdfRelatedCabinetsComponent implements OnInit {
  @Input() relatedCabinets: CabinetDatagridItem[];

  constructor() { }

  ngOnInit() {
  }

}
