import { Component, Input, OnInit } from '@angular/core';
import { RelatedFacility } from '../../../../shared/models/related-facility.model';

@Component({
  selector: 'pdf-related-facilities',
  templateUrl: './pdf-related-facilities.component.html',
  styleUrls: ['./pdf-related-facilities.component.scss']
})
export class PdfRelatedFacilitiesComponent implements OnInit {
  @Input() relatedFacilities: RelatedFacility[];
  @Input() type = '';
  constructor() { }

  ngOnInit() {
  }

}
