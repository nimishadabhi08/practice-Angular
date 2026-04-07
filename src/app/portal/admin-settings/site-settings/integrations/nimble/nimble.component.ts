import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { NimbleService } from './service/nimble.service';
import {
  NimbleModel,
  NimbleDefaultContactTypeRadioOption,
  NimbleSyncSocialMediaURLRadioOption,
  NimbleSyncSocialMediaURLOption
} from './models/response/nimble-model';
import { UntypedFormBuilder, UntypedFormGroup, Validators, AbstractControl } from '@angular/forms';
import { Subject } from 'rxjs';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { IframeModalomponent } from '../../../../../shared/iframe-modal/iframe-modal.component';
import { AppConfig } from '../../../../../app.config';
import { LocalStoreManager } from '../../../../../services/local-store-manager.service';
import { KEYS } from '../../../../../services/keys';
import { SharedService } from '../../../../../shared/shared.service';

@Component({
  selector: 'app-integration-nimble',
  templateUrl: './nimble.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class NimbleComponent implements OnInit {
  @ViewChild('iframeModal', { static: true }) iframeModal: IframeModalomponent;
  
  nimbleModel: NimbleModel;
  nimbleForm: UntypedFormGroup;

  topLeftCornerLogoOptions: any[] = [];
  favIconOptions: any[] = [];
  importContactResponse: string = "";

  public defaultContactTypeOptions: any[] = [];
  public preferredSyncSocialMediaURLOptions: any[] = [];
  public configurationFilled: boolean = false;

  get nimbleEnable(): AbstractControl { return this.nimbleForm.get('nimbleEnable'); }
  get nimbleToken(): AbstractControl { return this.nimbleForm.get('nimbleToken'); }
  get nimbleDefaultContactType(): AbstractControl { return this.nimbleForm.get('nimbleDefaultContactType'); }
  get nimbleSyncSocialMediaURL(): AbstractControl { return this.nimbleForm.get('nimbleSyncSocialMediaURL'); }
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  baseURL: any;
  current_user: any;
  constructor(
    private service: NimbleService,
    private toastr: ToastrService,
    private fb: UntypedFormBuilder,
    private cdr: ChangeDetectorRef,
    private loader: LoaderService,
    private translate: TranslateService,
    private appConfig: AppConfig,
    private storageManager: LocalStoreManager,
    private sharedService : SharedService
  ) {
    this.baseURL = this.appConfig.config.rootURL;
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  ngOnInit() {
    this.nimbleForm = this.fb.group({
      nimbleEnable: ['', Validators.required],
      nimbleToken: ['', Validators.required],
      nimbleDefaultContactType: ['', Validators.required],
      nimbleSyncSocialMediaURL: [''],
    });

    this.getSetting()
  }

  ngAfterViewChecked() {
    //your code to update the model
    this.cdr.detectChanges();
  }

  public async getSetting() {
    try {
      this.loader.show();

      const response = await this.service.getSetting().toPromise();

      this.sharedService.setAdminSettingsTitle(response, "");

      this.nimbleModel = response;


      this.preferredSyncSocialMediaURLOptions = [];
      this.preferredSyncSocialMediaURLOptions.push({
        label: "Select Preferred Sync Social Media URL",
        value: ""
      });

      this.nimbleModel.NimbleSyncSocialMediaURL.Options[0].RadioOptions.forEach((item: NimbleSyncSocialMediaURLRadioOption) => {
        this.preferredSyncSocialMediaURLOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.defaultContactTypeOptions = [];
      this.defaultContactTypeOptions.push({
        label: "Select Default Contact Type",
        value: ""
      });

      this.nimbleModel.NimbleDefaultContactType.Options[0].RadioOptions.forEach((item: NimbleDefaultContactTypeRadioOption) => {
        this.defaultContactTypeOptions.push({
          label: item.ContactType,
          value: item.ContactTypeID
        });
      });

      if (this.nimbleModel.NimbleToken.Text != "")
        this.nimbleModel.NimbleToken.Text = "********";

      var defaultContactType = this.nimbleModel.NimbleDefaultContactType.Value.toString();
      
      if (defaultContactType == "0")
        defaultContactType = "";

      var syncSocialMediaURL = this.nimbleModel.NimbleSyncSocialMediaURL.Value.toString();

      if (syncSocialMediaURL == "0")
        syncSocialMediaURL = "";

      this.nimbleForm.patchValue({
        nimbleEnable: this.nimbleModel.NimbleEnable.Value,
        nimbleToken: this.nimbleModel.NimbleToken.Text,
        nimbleDefaultContactType: this.defaultContactTypeOptions.find(i => i.value === defaultContactType).value,
        nimbleSyncSocialMediaURL: this.preferredSyncSocialMediaURLOptions.find(i => i.value === syncSocialMediaURL).value
      });

      if (this.nimbleModel.NimbleToken.Text) {
        this.configurationFilled = true;
      } else {
        this.configurationFilled = false;
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingNimbleSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async testSetting() {
    try {
      this.loader.show();
      const data = {
        Data: {
          NimbleToken: this.nimbleForm.value.nimbleToken
        }
      };

      const response = await this.service.testSetting(data).toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message, "", {
            timeOut: 4000,
          });
        } else if (response.Status === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langTestNimbleSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langTestNimbleSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async onSubmit() {
    try {
      this.loader.show();
      const data = {
        Data: {
          NimbleEnable: this.nimbleForm.value.nimbleEnable,
          NimbleToken: this.nimbleForm.value.nimbleToken,
          NimbleDefaultContactType: this.nimbleForm.value.nimbleDefaultContactType,
          NimbleSyncSocialMediaURL: this.nimbleForm.value.nimbleSyncSocialMediaURL
        }
      };

      const response = await this.service.save(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.configurationFilled = true;
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSavingNimbleSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingNimbleSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async importContacts() {
    try {
      this.loader.show();
      this.importContactResponse = ""
      const response = await this.service.importContacts().toPromise();

      if (response) {
        if (response.Status === true) {
          this.importContactResponse = response.Message;
        } else if (response.Status === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langErrorO365ImportContacts'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langErrorO365ImportContacts'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }
  showLog() {
    this.iframeModal.show(this.baseURL + '/support/?rID=Sync&Item=Nimble');
  }
}

