import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { from, Observable, of, Subject, Subscription, timer,interval } from 'rxjs';
import { finalize, map, repeatWhen, take, takeUntil, takeWhile, tap } from 'rxjs/operators';
import { LoaderService } from '../../components/loader/loader.service';
import { LoginService } from '../login.service';


@Component({
  selector: 'app-portal-auth',
  templateUrl: './portal-auth.component.html',
  styleUrls: ['./portal-auth.component.scss']
})
export class PortalAuthComponent implements OnInit {
  @ViewChild('circle-progress', { static: true }) circleProgress: HTMLElement;

  @Input() data: any;
  @Input() settings: any;

  portalAuthSetupFormGroup: UntypedFormGroup;
  portalAuthFormGroup: UntypedFormGroup;

  testPortalSuccess: boolean = false;
  showOtpInvalidMessage: boolean = false;
  showTestSuccessMessage: boolean = false;
  generateTempPassword: boolean = false;
  generateTempPasswordConfirm: boolean = false;

  counterSeconds: number = 0;
  stopTimer$ = new Subject();

  counter$: Observable<{ time: number, percentage: number }>;

  get secretKey(): AbstractControl { return this.portalAuthSetupFormGroup.get('secretKey'); }
  get setupOtp(): AbstractControl { return this.portalAuthSetupFormGroup.get('setupOtp'); }

  get otp(): AbstractControl { return this.portalAuthFormGroup.get('otp'); }

  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();

  getPushedOTPSubscription: Subscription;

  backupCodes: any[] = [];
  PAUTHTemp: boolean = false;
  
  constructor(
    private fb: UntypedFormBuilder,
    private loginService: LoginService,
    private toastr: ToastrService,
    private translate: TranslateService,
    private loader: LoaderService,
    private router: Router,
  ) {

    this.getPushedOTPSubscription = interval(3000).subscribe((x => {
      this.getPushedOTP();
    }));
  

  }

  ngOnInit(): void {
    // Initialize Portal Auth Setup
    this.portalAuthSetupFormGroup = this.fb.group({
      secretKey: ['', Validators.required],
      setupOtp: ['', Validators.required],
    });

    this.portalAuthFormGroup = this.fb.group({
      otp: ['', Validators.required],
    });

    // if (this.data && this.data.PortalAuth === true) {
      this.configureCountdownTimer(60);
    // }

    if (!this.data.hasOwnProperty("PortalAuthSetup")) {
      this.data.PortalAuthSetup = false;
    }


  }

  /**
   * Callback when the successfuly Portal Auth test has been closed.
   * 
   * @param event is the event associated with the dismiss of the alert message
   */
  onClosePortalTestMessage(event: any) {
    this.showTestSuccessMessage = false;
  }

  /**
   * Callback when an invalid OTP message has been closed.
   * 
   * @param event is the event associated with the dismiss of the alert message
   */
  onInvalidMessageClose(event: any) {
    this.showOtpInvalidMessage = false;
  }

  /**
   * Callback for the Test button click for the Portal Auth Setup process.
   */
  onTestClick(event: any) {
    // Returns and do nothing when the form group is invalid (any of the secret or otp are empty)
    if (!this.portalAuthSetupFormGroup || !this.portalAuthSetupFormGroup.valid) {
      return;
    }

    // Call with the secret and otp values to the endpoint
    this.loginService.testPortalAuthSecretOtp(this.secretKey.value, this.setupOtp.value).pipe(
      take(1),
    ).subscribe(response => {
      if (response && response.Success === true) {
        if (response && response.Message) {
          this.toastr.success(response.Message);
        }
        this.testPortalSuccess = true;
        this.showTestSuccessMessage = true;
      }
      else if (response && response.Success === false) {
        if (response && response.Message) {
          this.toastr.error(response.Message);
        }
        this.testPortalSuccess = false;
        this.showTestSuccessMessage = false;
      }
      else {
        this.toastr.error(this.translate.instant('langThereWasAnErrorWhileTestingPortalAuth'));
      }
    }, (err) => {
      console.error(err);
      this.toastr.error(this.translate.instant('langThereWasAnErrorWhileTestingPortalAuth'));
    });
  }

  /**
   * Callback for clicking on the Sign In button after testing the secret and OTP in the previous step.
   */
  onSubmitSecretOtp(event: any) {
    // Returns and do nothing when the form group is invalid (any of the secret or otp are empty)
    if (!this.portalAuthSetupFormGroup || !this.portalAuthSetupFormGroup.valid) {
      return;
    }
    this.loader.show();
    // Call with the secret and otp values to the endpoint
    this.loginService.submitPortalAuthKey(this.secretKey.value, this.setupOtp.value).pipe(
      take(1),
    ).subscribe(response => {
      this.loader.hide();
      if (response && response.Success === true) {
        if (response && response.Message) {
          this.toastr.success(response.Message);
          this._emitter.emit();
        }
      }
      else if (response && response.Success === false) {
        if (response && response.Message) {
          var msg = response.Message;

          if (response.Message.includes('alert alert-info fade in')) {
            msg = response.Message.replace("<div class='alert alert-info fade in'><i class='fa-fw fa fa-info'></i><br><br><strong>", "")
              .replace("</strong></div>", "");
          }

          this.toastr.error(msg, null, { enableHtml: true});
        }
      }
      else {
        this.toastr.error(this.translate.instant('langThereWasAnErrorWhileSubmittingPortalAuth'));
      }
    }, (err) => {
      this.loader.hide();
      console.error(err);
      this.toastr.error(this.translate.instant('langThereWasAnErrorWhileSubmittingPortalAuth'));
    });
  }

  /**
   * Callback for the sign in button when user is ready for login using OTP.
   * 
   * @param event is the event associated with the buttont click
   */
  signIn(event: any) {
    this.loader.show();
    // Validate if portal auth form group exists and it is valid
    if (!this.portalAuthFormGroup || !this.portalAuthFormGroup.valid) {
      return;
    }

    this.loader.show();
    this.loginService.validatePortalAuth(this.otp.value).pipe(
      take(1),
      finalize(() => this.loader.hide()),
    ).subscribe(response => {
      this.loader.hide();
      if (response && response.Success === true) {
        // Show message if it exists on the response object
        if (response.Message) {
          this.toastr.success(response.Message);
        }

        this.getPushedOTPSubscription.unsubscribe();

        if (this.data.DisplayTempPasswords && this.generateTempPassword == true) {
          this.PAUTHTemp = true;
        }
        else {
          this._emitter.emit();
        }
       
      }
      else if (response && response.Success === false) {
        // invalid otp, show message
        this.showOtpInvalidMessage = true;
      }
      else {
        this.toastr.error(this.translate.instant('langThereWasAnErrorWhileSubmittingPortalAuth'));
      }
    }, (err) => {
      this.loader.hide();
      console.error(err);
      this.toastr.error(this.translate.instant('langThereWasAnErrorWhileSubmittingPortalAuth'));
    }); 
  }

  /**
   * Starts a countdown timer with 60 seconds to wait for user input
   */
  configureCountdownTimer(seconds: number) {
    this.counterSeconds = seconds;
    this.counter$ = timer(0, 1000).pipe(
      takeUntil(this.stopTimer$),
      map(() => {
        if (this.counterSeconds === 0) {
          this.counterSeconds = seconds;
        }

        this.counterSeconds--;

        return this.counterSeconds;
      }),
      map((t) => ({ time: t, percentage: (((100 * t)) / 60) })),
    );
  }

  /**
   * Stops the timer in place.
   */
  stopTimer() {
    this.stopTimer$.next();
  }

  getPushedOTP() {
    // Call with the secret and otp values to the endpoint
    this.loginService.GetPushedOTP().pipe(
      take(1),
    ).subscribe(response => {
      if (response) {
        if (response.Token != "") {
          this.portalAuthFormGroup.patchValue({
            otp: response.Token
          });

          this.signIn(null);

          this.getPushedOTPSubscription.unsubscribe();
        }
      }
    }, (err) => {
      console.error(err);
      this.toastr.error(this.translate.instant('langThereWasAnErrorWhileTestingPortalAuth'));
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
        this.toastr.error("Error while generate temp passwords");
      }
    } catch (error) {
      this.toastr.error("Error while generate temp passwords");
      throw error;
    } finally {
      this.loader.hide();
    }

  }

  continue() {
    this._emitter.emit();
  }
}
