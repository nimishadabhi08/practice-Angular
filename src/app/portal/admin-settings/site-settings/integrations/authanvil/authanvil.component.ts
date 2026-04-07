import { Component, OnInit, OnDestroy } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, AbstractControl } from '@angular/forms';
import { AuthanvilService } from './service/authanvil.service';
import { ToastrService } from 'ngx-toastr';
import { takeUntil, finalize } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { AuthAnvilModel } from './models/authanvil.model';
import { AppConfig } from '../../../../../app.config';
import { Helpers } from '../../../../../core/helpers/customHelpers';
import { ModalsService } from '../../../../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../../../../core/services/modals/default-priorities.enum';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { SharedService } from '../../../../../shared/shared.service';

@Component({
  selector: 'app-authanvil',
  templateUrl: './authanvil.component.html',
  styleUrls: ['./authanvil.component.scss']
})
export class AuthanvilComponent implements OnInit, OnDestroy {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  public loading: boolean = false;
  public authAnvilModel: AuthAnvilModel;
  public configurationGroup: UntypedFormGroup;
  public rootURL: string;

  get website(): AbstractControl { return this.configurationGroup.get('website'); }
  get siteId(): AbstractControl { return this.configurationGroup.get('siteId'); }
  get user(): AbstractControl { return this.configurationGroup.get('user'); }
  get pin(): AbstractControl { return this.configurationGroup.get('pin'); }
  get passcode(): AbstractControl { return this.configurationGroup.get('passcode'); }

  constructor(
    private _fb: UntypedFormBuilder,
    private _authAnvilService: AuthanvilService,
    private _toastr: ToastrService,
    private _config: AppConfig,
    private modals: ModalsService,
    private loader: LoaderService,
    private sharedService : SharedService
  ) {
    this.rootURL = this._config.config.rootURL;

    this.configurationGroup = this._fb.group({
      enable: [false],
      website: [''],
      siteId: [''],
      user: [''],
      pin: [''],
      passcode: ['']
    });

    this.getSettings();
  }

  ngOnInit() {
  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  public getSettings() {
    this.loader.show();
    this._authAnvilService.getSettings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Status === false) {
        this._toastr.error(response.Message);
      } else if (response) {
        this.authAnvilModel = response;
        this.sharedService.setAdminSettingsTitle(response, "");
        this.configurationGroup.patchValue({
          enable: this.authAnvilModel.AuthAnvilEnable.Value,
          website: this.authAnvilModel.AuthAnvilWeb.Text,
          siteId: this.authAnvilModel.AuthAnvilSiteID.Text,
          user: this.authAnvilModel.AuthAnvilUser.Text,
          pin: this.authAnvilModel.AuthAnvilPIN.Text,
          passcode: this.authAnvilModel.AuthAnvilPasscode.Text
        });
      } else {
        this._toastr.error('Error while getting AuthAnvil Settings');
      }
    }, error => {
      this._toastr.error('Error while getting AuthAnvil Settings');
      throw error;
    });
  }

  public updateSettings() {
    if (this.configurationGroup.invalid) {
      this.configurationGroup.markAllAsTouched();
      this.configurationGroup.updateValueAndValidity();
      return;
    }    
    
    const data = {
      Data: {
        AuthAnvilEnable: this.configurationGroup.value.enable,
        AuthAnvilWeb: this.configurationGroup.value.website,
        AuthAnvilSiteID: this.configurationGroup.value.siteId,
        AuthAnvilPasscode: this.configurationGroup.value.passcode === '' ? '********' : this.configurationGroup.value.passcode
      }
    };

    this._authAnvilService.updateSettings(data).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && !response.Success) {
        this._toastr.error(response.Message);
      } else if (response && response.Success) {
        this._toastr.success(response.Message, null, { timeOut: 5000 });
      }
    }, error => {
      this._toastr.error('Error while updating AuthAnvil Settings');
      throw error;
    });
    
  }

  public testAuthAnvil() {
    if (this.configurationGroup.invalid) {
      this.configurationGroup.markAllAsTouched();
      this.configurationGroup.updateValueAndValidity();
      return;
    }

    const data = {
      Data: {
        AuthAnvilWeb: this.configurationGroup.value.website,
        AuthAnvilSiteID: this.configurationGroup.value.siteId,
        AuthAnvilUser: this.configurationGroup.value.user,
        AuthAnvilPIN: this.configurationGroup.value.pin,
        AuthAnvilPasscode: this.configurationGroup.value.passcode
      }
    };


    this._authAnvilService.test(data).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && !response.Success) {
        const html = Helpers.getMessageFromIntegrationTestingResponse(response);
        this.modals.enqueue({
          icon: 'error',
          title: "Error",
          html
        }, DefaultPriorities.INTEGRATION_TESTING_ERROR).subscribe();
      } else if (response && response.Success) {
        this._toastr.success(response.Message, null, { timeOut: 5000 });
      }
    }, error => {
      this._toastr.error('Error while testing AuthAnvil');
      throw error;
    });

  }

}
