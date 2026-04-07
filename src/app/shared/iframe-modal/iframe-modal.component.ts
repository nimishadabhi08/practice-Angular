import { Component, ViewChild, OnInit, EventEmitter, Output, SecurityContext, ViewEncapsulation, Host, HostBinding } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../shared.service';
import { SafeResourceUrl, DomSanitizer } from '@angular/platform-browser';
declare let jQuery: any;

@Component({
  selector: 'iframe-modal',
  styleUrls: ['../../portal/portal.style.scss'],
  templateUrl: './iframe-modal.template.html',
  encapsulation: ViewEncapsulation.None
})

export class IframeModalomponent implements OnInit {
  @HostBinding('style.z-index') zIndex = 3;
  @ViewChild('iframeModal', { static: true }) public iframeModal: ModalDirective;
  @Output() closeiFrame: EventEmitter<number> =   new EventEmitter();
  urlSafe: SafeResourceUrl = null;
  url: string;

  constructor(
    private _toastr: ToastrService,
    private sanitizer: DomSanitizer,
    private _sharedService: SharedService) {
  }

  ngOnInit(): void { }


  show(_url) {
    this.iframeModal.show();
    setTimeout(() => {
      this.url = _url;
    }, 200);
  }

  close() {
    jQuery('#sidebar').css('display', 'block');
    this.urlSafe = null;
    this.closeiFrame.emit();
    this.iframeModal.hide();
    jQuery('.sidebar').attr('style', 'z-index: 2 !important');
    jQuery('.widget').attr('style', 'z-index: 0 !important');
  }
}
