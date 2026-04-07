import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { LoginService } from './../login/login.service';
import { LayoutService } from './../layout/layout.service';
import { loginParam } from './../login/login.model';
import {UntypedFormBuilder, UntypedFormGroup, Validators, AbstractControl, UntypedFormControl} from '@angular/forms';
import { MustMatch } from './../core/helpers/must-match.validator';
import { Subscription } from 'rxjs';
import { LoaderService } from '../components/loader/loader.service';

@Component({
  selector: 'app-password-reset',
  templateUrl: './passwordreset.template.html',
  styleUrls: ['./../login/login.style.scss']
})
export class PasswordResetComponent implements OnInit {

  private paramsSub: Subscription;

  settings: any;

  
  resetPasswordForm: UntypedFormGroup;

  baseURL: string;

  token: string = "";

  get password(): AbstractControl { return this.resetPasswordForm.get('password'); }
  get confirmPassword(): AbstractControl { return this.resetPasswordForm.get('confirmPassword'); }

  paramList: loginParam = new loginParam();

  submitted = false;

  resetPasswordError: string;
  resetPasswordSuccess: string;
  domain: string;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: UntypedFormBuilder,
    private layoutService: LayoutService,
    protected loginService: LoginService,
    private loader: LoaderService,
  ) {

    this.paramsSub = route.queryParams.subscribe(params => {
      this.token = params['token'] ? params['token'] : "";
      this.domain = params['D'] ? params['D'] : "";
    });

    this.baseURL = this.loginService.config.rootURL;
  }

  ngOnInit() {

    $(".customizer").css("height", "100vh");
    $("#sidebar").css("height", "100vh");
    $(".sidebar-content").css("height", "calc(100vh - 90px)");
    $("body").css("zoom", "100%");

    this.resetPasswordForm = this.fb.group({
      password: new UntypedFormControl('', [Validators.required, Validators.minLength(3)]),
      confirmPassword: new UntypedFormControl('', [Validators.required, Validators.minLength(3)])
    }, { validator: MustMatch('password', 'confirmPassword') });

    this.route.queryParams.subscribe(params => {
      this.paramList = params as loginParam;
    });

    this.loader.show();

    if (this.token == "")
      this.router.navigate(['login']);
    else
      this.setUpSettings();
  }

  get f() { return this.resetPasswordForm.controls; }


  private async setUpSettings() {
    try {
      const res = await this.loginService.loginSettings(this.paramList).toPromise();

      if (res) {
        this.settings = res;

        if (res.icon) {
          this.loginService.document.getElementById('faviconIcon')
            .setAttribute('href', `${this.baseURL}${res.icon}`);
        } else {
          this.loginService.document.getElementById('faviconIcon')
            .setAttribute('href', `${this.baseURL}${this.loginService.config.favicon}`);
        }

        this.setUpLogoAndMessage();
      }

      const requestedpage = localStorage.getItem('requestedPage');
      // this.saveAllSettings();
      const themeSettings = localStorage.getItem('themeSettings');

      localStorage.clear();
      if (themeSettings) localStorage.setItem('themeSettings', themeSettings);

      if (typeof requestedpage !== 'undefined' && requestedpage !== null) {
        localStorage.setItem('requestedPage', requestedpage);
      }
    } catch (error) {
      console.log('error: ', error);
    } finally {
      this.loader.hide();
    }

  }

  private setUpLogoAndMessage(): void {
    if (this.paramList.logo)
      this.settings.image = this.paramList.logo;

    if (this.paramList.message)
      this.settings.title = this.paramList.message;
  }

  checkPasswords(group: UntypedFormGroup) { // here we have the 'passwords' group
    let pass = group.get('password').value;
    let confirmPass = group.get('confirmPass').value;

    return pass === confirmPass ? null : { notSame: true }
  }

  onSubmit() {
    this.submitted = true;

    // stop here if form is invalid
    if (this.resetPasswordForm.invalid) {
      return;
    }

    var data = {
      Data: {
        Reset: this.token,
        Domain : this.domain,
        Password: this.resetPasswordForm.value.password,
        ConfirmPassword: this.resetPasswordForm.value.confirmPassword
      }
    }

    this.loader.show();
    this.loginService.resetPassword(data)
      .subscribe(response => {
        this.loader.hide();
        if (response) {
          if (response.Success == 'false' || response.Success == false) {
            this.resetPasswordError = response.Message;
          } else {
            var self = this;
            this.resetPasswordSuccess = response.Message + " You will be redirected to login page.";

            this.layoutService.logout().subscribe(res => {
              setTimeout(function () {
                self.router.navigate(['login']);
              }, 5000);
            }, error => {
              console.log('error', error);
              this.loader.hide();
            });

          }
        } else {
          console.log('Reset Password Failed');
        }
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });

  }

  private HideErrorAfter5sec() {
    setTimeout(() => {
      if (this.resetPasswordError) {
        this.resetPasswordError = '';
      }
    }, 5000);
  }

  closeAlert() {
    this.resetPasswordError = '';
    this.resetPasswordSuccess = '';
  }

}
