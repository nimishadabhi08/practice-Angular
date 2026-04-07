import { Component, Input, OnInit } from '@angular/core';
import { IPNetworkDatagridItem } from '../../../../shared/models/ip-network-datagrid-item';

@Component({
  selector: 'pdf-related-ip-networks',
  templateUrl: './pdf-related-ip-networks.component.html',
  styleUrls: ['./pdf-related-ip-networks.component.scss']
})
export class PdfRelatedIpNetworksComponent implements OnInit {
  @Input() relatedIPNetworks: IPNetworkDatagridItem[];

  constructor() { }

  ngOnInit() {
  }

}
