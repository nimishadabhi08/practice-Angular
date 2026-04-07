import { Component, OnInit, Injector } from '@angular/core';
import { ImportBase } from './../../../../classes/import-base';
import { ImportRequest } from './../../../../../portal-import-modal/models/requests/import-request';
import { KeyValue } from '@angular/common';

@Component({
  selector: 'app-ip-network',
  templateUrl: './../../../../common-templates/simple-import.component.html',
  styleUrls: ['./ip-network.component.scss']
})
export class IpNetworkComponent extends ImportBase implements OnInit {

  public columns = {
    'CompanyName': { title: 'Company Name', width: '100px' },
    'Site': { title: 'Site', width: '100px' },
    'IPNetworkName': { title: 'IP Network Name', width: '100px' },
    'IPNetworkAddress': { title: 'IP Network Address', width: '120px' },
    'SubnetMask': { title: 'Subnet Mask', width: '100px' },
    'DHCP': { title: 'DHCP', width: '100px' },
    'DNS1': { title: 'DNS1', width: '100px' },
    'DNS2': { title: 'DNS2', width: '150px' },
    'Description': { title: 'Description', width: '180px' },
    'Gateway': { title: 'Gateway', width: '100px' },
    'VLAN': { title: 'VLAN', width: '100px' }
  };

  constructor(_injector: Injector) {
    super(_injector);
  }

  ngOnInit() {
    this.importRequest = new ImportRequest('IPNetworks', null,true);
    this.loadInfo();
    this.fileUploadKey = 'IPNetwork';
  }


  originalOrder = (a: KeyValue<number, string>, b: KeyValue<number, string>): number => {
    return 0;
  }
}
