import { Component, OnInit, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { VMType } from '../../../shared/models/enums/vm-type.enum';
import { VCenterVM } from '../../../shared/models/vcenter-vm.model';

@Component({
  selector: 'vm-listing',
  templateUrl: './vm-listing.component.html',
  styleUrls: ['./vm-listing.component.scss']
})
export class VmListingComponent implements OnInit {
  @ViewChild('vmListingModal', { static: true }) public modal: ModalDirective;
  public type: string;
  public title: string;
  public vmList: VCenterVM[] = [];
  public vmType = VMType;

  constructor() { }

  ngOnInit() {
  }

  public show(type: string, title: string, vmList: VCenterVM[]): void {
    this.type = type;
    this.title = title;
    this.vmList = vmList;

    this.modal.show();
  }

  public close(): void {
    this.modal.hide();
  }

}
