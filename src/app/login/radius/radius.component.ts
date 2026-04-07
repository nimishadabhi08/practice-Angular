import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { AbstractControl, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { LoaderService } from '../../components/loader/loader.service';
import { LoginService } from '../login.service';

@Component({
  selector: 'app-radius',
  templateUrl: './radius.component.html',
  styleUrls: ['./../login.style.scss']
})
export class RadiusComponent implements OnInit {
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  radiusForm: UntypedFormGroup;
  radiusAuthError: string = "";
  radiusAuthSuccess: string = "";
  radiusAttempts=0;
  get passcode(): AbstractControl { return this.radiusForm.get('passcode'); }
  constructor(private fb: UntypedFormBuilder, protected loginService: LoginService, private loader: LoaderService,
    public translate: TranslateService  ) {
    this.radiusForm = this.fb.group({
      passcode: ['']
    });
  }

  ngOnInit() {

  }

  public onSubmit() {
    this.radiusAuthError = '';
    if (!this.radiusForm.valid) {
      this.radiusForm.markAllAsTouched();
      return;
    }
    this.loader.show();
    this.loginService.CheckRadius(this.radiusForm.get('passcode').value)
      .subscribe(response => {
        this.loader.hide();
        if (response.Success === true) {
          this.radiusAuthSuccess = response.Message;
          // All Well. Redirect to Dashboard page.
          this._emitter.emit();

        } else if (response.Success === false) {
          this.radiusAttempts = response.RadiusAttempts;
          if (this.radiusAttempts >= 4) {
            this.radiusAuthError = this.translate.instant("langLoginAttemptFail")
            setTimeout(() => {                          
              this._emitter.emit("EXCEED_ATTEMPTS");
            }, 500);
          }
          else
          this.radiusAuthError = response.Message;
        } else {
          this.radiusAuthError = "Error while checking passcode";
          console.log('response: ', response);
        }
      }, error => {
        this.radiusAuthError = "Error while checking passcode";
        console.log('error: ', error);
        this.loader.hide();
      });

  }
  closeAlert() {
    this.radiusAuthError = '';
    this.radiusAuthSuccess = '';
  }
  onCancel() {
    this._emitter.emit("error");
  }
}
