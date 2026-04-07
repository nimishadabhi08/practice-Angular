import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { RadiusService } from './service/radius.service';
import {
  RadiusModel

} from './models/response/radius-model';
import { UntypedFormBuilder, UntypedFormGroup, Validators, AbstractControl } from '@angular/forms';
import { Helpers } from '../../../../../core/helpers/customHelpers';
import { ModalsService } from '../../../../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../../../../core/services/modals/default-priorities.enum';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { SharedService } from '../../../../../shared/shared.service';

declare let moment: any;

@Component({
  selector: 'app-integration-radius',
  templateUrl: './radius.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class RadiusComponent implements OnInit {
    radiusModel: RadiusModel;
  radiusForm: UntypedFormGroup;

  get radiusEnable(): AbstractControl { return this.radiusForm.get('radiusEnable'); }
  get radiusPrimaryAuth(): AbstractControl { return this.radiusForm.get('radiusPrimaryAuth'); }
  get radiusServer(): AbstractControl { return this.radiusForm.get('radiusServer'); }
  get radiusServer2(): AbstractControl { return this.radiusForm.get('radiusServer2'); }
  get radiusPreSharedKey(): AbstractControl { return this.radiusForm.get('radiusPreSharedKey'); }
  get radiusUser(): AbstractControl { return this.radiusForm.get('radiusUser'); }
  get radiusPassCode(): AbstractControl { return this.radiusForm.get('radiusPassCode'); }

  constructor(
    private service: RadiusService,
    private toastr: ToastrService,
    private fb: UntypedFormBuilder,
    private modals: ModalsService,
    private loader: LoaderService,
    private translate: TranslateService,
    private sharedService : SharedService
  ) {

  }

  ngOnInit() {
    this.radiusForm = this.fb.group({
      radiusEnable: [''],
      radiusPrimaryAuth: [''],
      radiusServer: ['', Validators.required],
      radiusServer2: [''],
      radiusPreSharedKey: ['', Validators.required],
      radiusUser: ['', Validators.required],
      radiusPassCode: ['', Validators.required],
    });

    this.getSetting()
  }

  public async getSetting() {
    try {
      this.loader.show();

      const response = await this.service.getSetting().toPromise();

      this.sharedService.setAdminSettingsTitle(response, "");

      this.radiusModel = response;

      this.radiusForm.patchValue({
        radiusEnable: this.radiusModel.RadiusEnable.Value,
        radiusPrimaryAuth: this.radiusModel.RadiusPrimaryAuth.Value,
        radiusServer: this.radiusModel.RadiusServer.Text,
        radiusServer2: this.radiusModel.RadiusServer2.Text,
        radiusPreSharedKey: this.radiusModel.RadiusPreSharedKey.Text,
        radiusUser: this.radiusModel.RadiusUser.Text,
        radiusPassCode: this.radiusModel.RadiusPasscode.Text
      });

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingRadiusSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async testSetting() {
    if (this.radiusForm.value.radiusUser == "") {
      this.toastr.error(this.translate.instant('langEnterUservalue'));
      return;
    }
    try {
      this.loader.show();
      const data = {
        Data: {
          RadiusServer: this.radiusForm.value.radiusServer,
          RadiusPreSharedKey: this.radiusForm.value.radiusPreSharedKey,
          RadiusUser: this.radiusForm.value.radiusUser,
          RadiusPasscode: this.radiusForm.value.radiusPassCode,
        }
      };

      const response = await this.service.testSetting(data).toPromise();

      if (response.Success === true) {
        this.toastr.success(response.Message,"", {
          timeOut: 4000,
        });
      } else if (response.Success === false) {
        const html = Helpers.getMessageFromIntegrationTestingResponse(response);
        this.modals.enqueue({
          icon: 'error',
          title: "Error",
          html
        }, DefaultPriorities.INTEGRATION_TESTING_ERROR).subscribe();
      } else {
        this.toastr.error(this.translate.instant('langTestRadiusError'));
        console.log('response: ', response);
      }
      
    } catch (error) {
      this.toastr.error(this.translate.instant('langTestRadiusError'));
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
          RadiusEnable: this.radiusForm.value.radiusEnable,
          RadiusPrimaryAuth: this.radiusForm.value.radiusPrimaryAuth,
          RadiusServer2: this.radiusForm.value.radiusServer2,
          RadiusServer: this.radiusForm.value.radiusServer,
          RadiusPreSharedKey: this.radiusForm.value.radiusPreSharedKey,
          RadiusUser: this.radiusForm.value.radiusUser,
          RadiusPasscode: this.radiusForm.value.radiusPassCode,
        }
      };

      const response = await this.service.save(data).toPromise();

      if (response.Success === true) {
        this.toastr.success(response.Message);
      } else if (response.Success === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langSaveRadiusError'));
        console.log('response: ', response);
      }
      
    } catch (error) {
      this.toastr.error(this.translate.instant('langSaveRadiusError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }
}
