import { Component, EventEmitter, OnInit, Output, ViewChild, Input } from '@angular/core';
import { AbstractControl, UntypedFormBuilder, FormGroup } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { ImportType } from '../../layout/portal-import-modal/models/import-type';
import { PrimeOption } from '../models/prime-option.model';
import { SharedService } from '../shared.service';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { UserModel } from '../../feature-modules/my-portal/models/user.model';
import { KEYS } from '../../services/keys';
import { LoaderService } from '../../components/loader/loader.service';
import { AppConfig } from '../../app.config';

@Component({
  selector: 'access-denied',
  templateUrl: './access-denied.component.html'
})
export class AccessDeniedComponent implements OnInit {
  @ViewChild('accessDeniendModal', { static: true }) public accessDeniendModal: ModalDirective;
  @Input() accessDeniedResponse: any = null;
  email: string = "";
  private _currentUser: UserModel;
  loading: boolean = false;
  requestAccessReason: string = "";
  @Input() isModal: boolean = false;
  config: any;
  baseURL: any;

  constructor(
    private _fb: UntypedFormBuilder,
    private _sharedService: SharedService,
    private _toastr: ToastrService,
    private _storageManager: LocalStoreManager,
    private loader: LoaderService,
    config: AppConfig
  ) {
    this._currentUser = this._storageManager.getDataObject<UserModel>(KEYS.CURRENT_USER);
    this.config = config.getConfig();
    this.baseURL = this.config.rootURL;
  }

  ngOnInit() {

  }

  show() {
    this.accessDeniendModal.show();
  }

  close() {
    this.accessDeniendModal.hide();
  }

  requestAccess() {
    if (this.requestAccessReason == "")
      this._toastr.error("Please input request access reason.")
    else {
      this.loader.show();
      this._sharedService.requestAccess(this.accessDeniedResponse.URL, this.requestAccessReason, this.accessDeniedResponse.ClientID)
        .subscribe(response => {
          this.loader.hide();
          if (response && response.Success === false) {
            this._toastr.error(response.Message, '', {
              timeOut : 5000
            });
          }
          else {
            this._toastr.success(response.Message, '', {
              timeOut: 5000
            });

            if (this.isModal)
              this.close();
          }
        }, error => {
          this.loader.hide();
          this._toastr.error('Error while request access.');
          throw error;
        });
    }
  }

  checkKBUrl() {
    var serviceArea = localStorage.getItem("serviceArea");
    if (((serviceArea && serviceArea.toLowerCase() == "kb")
      || this.config.rootURL.toLowerCase().includes("kb.siportal.com"))) {
      return true;
    }

    return false;
  }
}
