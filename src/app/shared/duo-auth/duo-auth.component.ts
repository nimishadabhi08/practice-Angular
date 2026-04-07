import {
  Component,
  OnInit, ViewEncapsulation, ViewChild, Output, EventEmitter, Input
} from '@angular/core';
import { Router } from '@angular/router';
import { Utilities } from './../../services/utilities';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../../shared/shared.service';
import 'bootstrap/dist/js/bootstrap.bundle';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { TranslateService } from '@ngx-translate/core';
import { LoaderService } from '../../components/loader/loader.service';
import { LoginService } from '../../login/login.service';
import DuoWebSDK from 'duo_web_sdk';

@Component({
  selector: 'app-duo-auth',
  styleUrls: ['../../portal/portal.style.scss'],
  templateUrl: './duo-auth.template.html',
  encapsulation: ViewEncapsulation.None
})
export class DuoAuthComponent implements OnInit {

  @ViewChild('duoAuthModal', { static: true }) duoAuthModal: ModalDirective;
  @Output() authCompleted: EventEmitter<any> = new EventEmitter<any>();

  @Input() type: string = "passowrd";

  credentialID: any = "";
  credentialType: any = "";
  clientId: any = "";
  twoFAType: any = "";
  isOTP: boolean = false;
  uniqueID: string = "";

  constructor(
    public router: Router,
    private toastr: ToastrService,
    private service: SharedService,
    protected utilities: Utilities,
    private translate: TranslateService,
    private loader: LoaderService,
    private loginService: LoginService,
  ) {
    this.uniqueID = Math.random().toString(36).replace('0.', "duo_" || '')
  }

  iconHTML = (icon) => '<i class=\'fa ' + icon + '\'></i> ';

  ngOnInit(): void {

  }

  public async verifyDuoAuthResponse(response: any) {
    if (this.isOTP) {
      this.service.getOTP(this.clientId,this.credentialType, this.credentialID, this.twoFAType, response.elements.sig_response.value)
        .subscribe(response => {
          if (response) {
            if (response.hasOwnProperty("2FARequired")) {
              this.toastr.error('Error while DUO authorization.');
            }
            else {
              this.close();
              this.authCompleted.emit(response);
            }
          }
          else {
            this.toastr.error('Error while DUO authorization.');
          }
        }, error => {
          this.toastr.error('Error while DUO authorization.');
        });
    }
    else {
      if (this.type == "password") {
        this.service.getPassword(this.credentialID, this.credentialType, this.clientId, this.twoFAType, response.elements.sig_response.value)
          .subscribe(response => {
            if (response) {
              if (response.hasOwnProperty("2FARequired")) {
                this.toastr.error('Error while DUO authorization.');
              }
              else {
                this.close();
                this.authCompleted.emit(response);
              }
            }
            else {
              this.toastr.error('Error while DUO authorization.');
            }
          }, error => {
            this.toastr.error('Error while DUO authorization.');
          });
      }
      else {
        this.service.pwdChangeList(this.credentialType,this.credentialID,this.clientId, this.twoFAType, response.elements.sig_response.value)
          .subscribe(response => {
            if (response) {
              if (response.hasOwnProperty("2FARequired")) {
                this.toastr.error('Error while DUO authorization.');
              }
              else {
                this.close();
                this.authCompleted.emit(response);
              }
            }
            else {
              this.toastr.error('Error while DUO authorization.');
            }
          }, error => {
            this.toastr.error('Error while DUO authorization.');
          });
      }
    }
  }

  async show(credentialID, credentialType, clientId = null, twoFAType = "", isOTP: boolean = false) {
    try {
      this.credentialID = credentialID;
      this.credentialType = credentialType;
      this.clientId = clientId;
      this.twoFAType = twoFAType;
      this.isOTP = isOTP;

      this.loader.show();
      const response = await this.loginService.getDuoSingRequest().toPromise();
      if (response) {
        if (response.Success === true) {
          var self = this;
          this.duoAuthModal.show();

          var data = JSON.parse(response.Message);
          DuoWebSDK.init({
            iframe: self.uniqueID,
            host: data.host,
            sig_request: data.sign_request,
            submit_callback: self.verifyDuoAuthResponse.bind(this),
          });
        }
        else
          this.toastr.error('Error while get duo sign request.');
      }

    } catch (error) {
      this.toastr.error('Error while get duo sign request.');
    } finally {
      this.loader.hide();
    }
  }

  

  close() {
    this.duoAuthModal.hide();
  }

  
}
