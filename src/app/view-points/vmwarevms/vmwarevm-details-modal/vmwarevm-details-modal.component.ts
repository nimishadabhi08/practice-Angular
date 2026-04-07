import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { VMType } from '../../../shared/models/enums/vm-type.enum';

@Component({
  selector: 'app-vmwarevm-details-modal',
  templateUrl: './vmwarevm-details-modal.component.html',
  styleUrls: ['./vmwarevm-details-modal.component.scss']
})
export class VmwarevmDetailsModalComponent implements OnInit {
  vmType = VMType;
  data: any;

  constructor(public bsModalRef: BsModalRef) { }

  ngOnInit() {
  }

}
