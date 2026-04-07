import { Component, HostBinding, OnInit, Inject, ViewChild, EventEmitter, Output, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AbstractControl, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { GoogleAuthSetupModel, RadioOption } from '../login.model';
import { LoginService } from '../login.service';
import { LoaderService } from '../../components/loader/loader.service';

@Component({
  selector: 'app-gauth',
  styleUrls: ['./../login.style.scss'],
  templateUrl: './gauth.template.html',
})
export class GAuthComponent implements OnInit {

  @ViewChild('alert') alert;
  @HostBinding('class') classes = 'login-page app';
  gAuthForm: UntypedFormGroup;
  @Input() gAuthModel: GoogleAuthSetupModel;
  get otp(): AbstractControl { return this.gAuthForm.get('otp'); }
  public rememberGOTPOptions: any[] = [];
  googleAuthError: string = "";
  generateTempPassword: boolean = false;
  generateTempPasswordConfirm: boolean = false;
  backupCodes: any[] = [];
  GAUTHTemp: boolean = false;

  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();

  GAuthAttempts: number = 0;

  constructor(
    public router: Router,
    protected loginService: LoginService,
    private fb: UntypedFormBuilder,
    private loader: LoaderService,
  ) {
    
  }

  ngOnInit(): void {
    this.gAuthForm = this.fb.group({
      otp: ['', Validators.required]
    });

    this.gAuthSetup();
  }

  public gAuthSetup() {
    this.rememberGOTPOptions = [];

    this.gAuthModel.RememberGOTP.Options[0].RadioOptions.forEach((item: RadioOption) => {
      this.rememberGOTPOptions.push({
        label: item.Text,
        value: item.Value,
        selected: item.Selected
      });
    });
  }

  public onSubmit() {

    if (!this.gAuthForm.valid) {
      return;
    }

    var RememberGOTP = "";
    if (this.gAuthModel.RememberGOTP.Value > 0)
      RememberGOTP = this.gAuthModel.RememberGOTP.Value.toString();

    this.loader.show();
    const data = {
      GOTP: this.gAuthForm.value.otp,
      RememberGOTP: RememberGOTP
    };

    this.loginService.checkGAuthOtp(data)
      .subscribe(response => {
        this.loader.hide();
        if (response.Success === true) {

          if (this.gAuthModel.DisplayTempPasswords && this.generateTempPassword == true) {
            this.GAUTHTemp = true;
          }
          else {
            // All Well. Redirect to Dashboard page.
            this._emitter.emit();
          }

        } else if (response.Success === false) {
          this.GAuthAttempts = response.GAuthAttempts;

          if (this.GAuthAttempts > 4) {
            this._emitter.emit("EXCEED_ATTEMPTS");
          }

          this.googleAuthError = response.Message;
        } else {
          this.googleAuthError = "Error while checking otp";
          console.log('response: ', response);
        }
      }, error => {
        this.googleAuthError = "Error while checking otp";
        console.log('error: ', error);
        // this.googleAuth = { login: true }
        this.loader.hide();
      });
    
  }

  closeAlert() {
    this.googleAuthError = '';
  }

  public async GenerateTP() {
    this.loader.show();
    try {
      const response = await this.loginService.GenerateTP().toPromise();

      if (response.Success) {
        this.backupCodes = response.Codes.split(",");
      }
      else {
        this.googleAuthError = "Error while generate temp passwords";
      }
    } catch (error) {
      this.googleAuthError = "Error while generate temp passwords";
      throw error;
    } finally {
      this.loader.hide();
    }

  }

  continue() {
    this._emitter.emit();
  }
}
