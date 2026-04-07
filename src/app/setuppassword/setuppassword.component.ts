import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { LoginService } from './../login/login.service';
import { LayoutService } from './../layout/layout.service';
import { User, loginParam } from './../login/login.model';
import {UntypedFormBuilder, UntypedFormGroup, Validators, AbstractControl, UntypedFormControl} from '@angular/forms';
import { takeUntil, finalize } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { LocalStoreManager } from '../services/local-store-manager.service';
import { KEYS } from '../services/keys';
import { MustMatch } from './../core/helpers/must-match.validator';
import { setTime } from 'ngx-bootstrap/chronos/utils/date-setters';
import { LoaderService } from '../components/loader/loader.service';

@Component({
  selector: 'app-setup-password',
  templateUrl: './setuppassword.template.html',
  styleUrls: ['./../login/login.style.scss']
})
export class SetupPasswordComponent implements OnInit {

  settings: any;

  
  setPasswordForm: UntypedFormGroup;

  baseURL: string;

  token: string = "";
  cId: string = null;
  domain: string = null;

  get password(): AbstractControl { return this.setPasswordForm.get('password'); }
  get confirmPassword(): AbstractControl { return this.setPasswordForm.get('confirmPassword'); }

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();

  public configurationFilled: boolean = false;

  paramList: loginParam = new loginParam();

  submitted = false;

  setupPasswordError: string;
  setupPasswordSuccess: string;

  constructor(
    private route: ActivatedRoute,
    private toastr: ToastrService,
    private router: Router,
    private fb: UntypedFormBuilder,
    private cdr: ChangeDetectorRef,
    private layoutService: LayoutService,
    protected loginService: LoginService,
    private loader: LoaderService,
  ) {
    this.baseURL = this.loginService.config.rootURL;
  }

  ngOnInit() {

    this.setPasswordForm = this.fb.group({
      password: new UntypedFormControl('', [Validators.required, Validators.minLength(3)]),
      confirmPassword: new UntypedFormControl('', [Validators.required, Validators.minLength(3)])
    }, { validator: MustMatch('password', 'confirmPassword') });

    this.route.queryParams.subscribe((params: loginParam) => {
      this.paramList = params as loginParam;

      if (params.token) {
        this.token = params.token;
      }

      if (params.cID) {
        this.cId = params.cID;
      }

      if (params.domain) {
        this.domain = params.domain;
      }
    });

    this.loader.show();

    if (this.token == "")
      this.router.navigate(['login']);
    else
      this.setUpSettings();
  }

  get f() { return this.setPasswordForm.controls; }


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
    if (this.setPasswordForm.invalid) {
      return;
    }

    this.loader.show();
    this.loginService.setupPassword(this.token,this.setPasswordForm.value.password, this.setPasswordForm.value.confirmPassword)
      .subscribe(response => {
        this.loader.hide();
        if (response) {
          if (response.success == 'false' || response.success == false) {
            this.setupPasswordError = response.message;
            //this.HideErrorAfter5sec();
          } else {
            var self = this;
            this.setupPasswordSuccess = response.message + " You will be redirected to login page.";

            this.layoutService.logout().subscribe(res => {
              setTimeout(function () {
                self.router.navigate(['login']);
              }, 5000);
            }, error => {
              this.router.navigate(['login']);
              console.log('error', error);
              this.loader.hide();
            });

          }
        } else {
          console.log('Password Setup Failed');
        }
      }, error => {
        console.log('error: ', error);
        // this.googleAuth = { login: true }
        this.loader.hide();
      });

  }

  private HideErrorAfter5sec() {
    setTimeout(() => {
      if (this.setupPasswordError) {
        this.setupPasswordError = '';
      }
    }, 5000);
  }

  closeAlert() {
    this.setupPasswordError = '';
    this.setupPasswordSuccess = '';
  }

}
