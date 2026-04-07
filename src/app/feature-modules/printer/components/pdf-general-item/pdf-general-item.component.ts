import { Component, Input, OnInit } from '@angular/core';
import { GeneralItem } from '../../../../shared/models/general-item.model';
import { PrinterUtility } from '../../printer-utility';

@Component({
  selector: 'pdf-general-item',
  templateUrl: './pdf-general-item.component.html',
  styleUrls: ['./pdf-general-item.component.scss']
})
export class PdfGeneralItemComponent implements OnInit {
  @Input() public item: GeneralItem;
  @Input() public type = '';
  @Input() public Classification: '';
  constructor(
    public utility: PrinterUtility
  ) { }

  ngOnInit() {
  }
}
