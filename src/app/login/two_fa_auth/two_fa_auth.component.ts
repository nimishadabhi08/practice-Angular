import { Component, HostBinding, OnInit, ViewChild, EventEmitter, Output, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AbstractControl, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { LoginService } from '../login.service';
import { LoaderService } from '../../components/loader/loader.service';

declare let jQuery: any;

@Component({
  selector: 'app-two-fa-auth',
  styleUrls: ['./../login.style.scss'],
  templateUrl: './two_fa_auth.template.html',
})
export class TwoFAAuthComponent implements OnInit {

  @ViewChild('alert') alert;
  @HostBinding('class') classes = 'login-page app';

  setupAuthForm: UntypedFormGroup;
  otpForm: UntypedFormGroup;

  baseURL: string;

  get secretQuestion(): AbstractControl { return this.setupAuthForm.get('secretQuestion'); }
  get secretAnswer(): AbstractControl { return this.setupAuthForm.get('secretAnswer'); }

  get otp(): AbstractControl { return this.otpForm.get('otp'); }
  get otpSecretAnswer(): AbstractControl { return this.otpForm.get('secretAnswer'); }

    public rememberGOTPOptions: any[] = [];
  authError: string = "";
  generateTempPassword: boolean = false;
  generateTempPasswordConfirm: boolean = false;
  backupCodes: any[] = [];

  @Input() twoFASetup: boolean = false;
  @Input() userName: string = "";

  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();

  otpModel: any = null;

  sendOTPError: string = "";

  authTemp: boolean = false;
  constructor(
    public router: Router,
    protected loginService: LoginService,
    private fb: UntypedFormBuilder,
    private loader: LoaderService,
  ) {

    this.baseURL = this.loginService.config.rootURL;
  }

  ngOnInit(): void {
    this.setupAuthForm = this.fb.group({
      secretQuestion: ['', Validators.required],
      secretAnswer: ['', Validators.required]
    });

    this.otpForm = this.fb.group({
      secretAnswer: ['', Validators.required],
      otp: ['', Validators.required]
    });

    if (!this.twoFASetup) {
      this.sendOTP();
    }
  }

  public onSubmitSetupAuth() {

    if (!this.setupAuthForm.valid) {
      return;
    }

    this.loader.show();
    const data = {
      SecretQuestion: this.setupAuthForm.value.secretQuestion,
      SecretAnswer: this.setupAuthForm.value.secretAnswer
    };

    this.loginService.TwoFASetup(data)
      .subscribe(response => {
        this.loader.hide();
        if (response.Success === true) {
          this._emitter.emit();
        } else if (response.Success === false) {
          this.authError = response.Message;
        } else {
          this.authError = "Error while setup 2FA";
          console.log('response: ', response);
        }
      }, error => {
        this.authError = "Error while setup 2FA";
        console.log('error: ', error);
        // this.googleAuth = { login: true }
        this.loader.hide();
      });

  }

  public sendOTP() {
    this.loginService.sendOTP()
      .subscribe(response => {
        this.loader.hide();
        if (response.Success === true) {
          this.sendOTPError = "";
          this.otpModel = response;
        } else if (response.Error) {
          this.sendOTPError = response.Error.replace("<a href=/logout>BACK</a>", "").replace("<a href=/>BACK</a>", "");
        } else {
          this.sendOTPError = "Error while send OTP";
          console.log('response: ', response);
        }
      }, error => {
          this.sendOTPError = "Error while send OTP";
        console.log('error: ', error);
        this.loader.hide();
      });

  }

  public onSubmitOTP() {

    if (!this.otpForm.valid) {
      return;
    }

    this.loader.show();
    const data = {
      Answer: this.otpForm.value.secretAnswer,
      Password: this.otpForm.value.otp
    };

    this.loginService.validateOTP(data)
      .subscribe(response => {
        
        if (response.Success === true) {
          this.loader.hide();
          if (this.otpModel.DisplayTempPasswords
            && this.generateTempPassword == true) {
            this.authTemp = true;
          }
          else {
            this._emitter.emit();
          }
          
        } else if (response.Success === false) {
          if (response.hasOwnProperty("v3Redirect"))
            window.location.replace(this.baseURL + response.v3Redirect);
          else {
            this.loginService.logout().subscribe(res => {
              this.loader.hide();
              this._emitter.emit("INVALID_OTP<ac>" + response.Message);
            }, error => {
                this.loader.hide();
                this._emitter.emit("INVALID_OTP<ac>Error while checking otp");
            });
            //this.authError = response.Message;
            
          }
        } else {
          this.authError = "Error while checking otp";
          console.log('response: ', response);
        }
      }, error => {
        this.authError = "Error while checking otp";
        console.log('error: ', error);
        this.loader.hide();
      });

  }

  closeAlert() {
    this.authError = '';
  }

  numberOnly(event): boolean {
    const charCode = (event.which) ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }

  continue() {
    this._emitter.emit();
  }

  logout() {
    this.loginService.logout().subscribe(res => {
      this._emitter.emit("error");
    }, error => {
      console.log('error', error);
      this.loader.hide();
    });
  }

  public async GenerateTP() {
    this.loader.show();
    try {
      const response = await this.loginService.GenerateTP().toPromise();

      if (response.Success) {
        this.backupCodes = response.Codes.split(",");
      }
      else {
        this.authError = "Error while generate temp passwords";
      }
    } catch (error) {
      this.authError = "Error while generate temp passwords";
      throw error;
    } finally {
      this.loader.hide();
    }

  }
}
