import { Component, Input, OnInit } from '@angular/core';
import { RelatedDevice } from '../../../../shared/models/related-device.model';

@Component({
  selector: 'pdf-related-devices',
  templateUrl: './pdf-related-devices.component.html',
  styleUrls: ['./pdf-related-devices.component.scss']
})
export class PdfRelatedDevicesComponent implements OnInit {
  @Input() relatedDevices: RelatedDevice[];
  constructor() { }

  ngOnInit() {
  }

}
