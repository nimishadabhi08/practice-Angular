
import { ModalDirective } from 'ngx-bootstrap/modal';
import { CloneObjectComponent } from '../../clone-object/clone-object.component';
import { Component, OnInit, Input, Output, EventEmitter, HostListener,ViewChild } from '@angular/core';

//import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-portal-details-options, portal-details-options',
  templateUrl: './portal-details-options.component.html',
  styleUrls: ['./portal-details-options.component.scss']
})
export class PortalDetailsOptionsComponent implements OnInit {
  @Input() options: any[];

  @Input() permissions: any;

  @Output() edit = new EventEmitter<void>();

  @Output() delete = new EventEmitter<any>();

  @Output() accessList = new EventEmitter<any>();

  @Output() copyCompany = new EventEmitter<void>();

  @Output() review = new EventEmitter<void>();

  @Input() CloneObjectID: string = '';
  @Input() CloneObjectType: string = '';
  @Input() CloneName: string = '';
  @Input() CloneTypeID: any;
  @Input() isReview: Boolean = false;
  @ViewChild('CloneObject', { static: true }) public CloneObject: CloneObjectComponent;

  screensize: any;
  @HostListener('window:resize', ['$event'])

  onResize(event) {
    this.screensize = event.target.innerWidth;
  }


  constructor(
  //private translate: TranslateService
  ) {
    this.screensize = window.innerWidth;
  }

  ngOnInit() {
    
  }

  clone() {
    this.CloneObject.show(this.CloneObjectID, this.CloneObjectType, this.CloneName, this.CloneTypeID);
  }

  onReview() {
    this.review.emit();
  }
}
