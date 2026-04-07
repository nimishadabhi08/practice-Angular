import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { DisableITPortalService } from './service/disable-it-portal.service';
import { DisableITPortalModel } from './models/response/disable-it-portal.model';
import { LockAdminMessageService } from '../../../../services/lock-admin-message.service';
import { LoaderService } from '../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { SharedService } from '../../../../shared/shared.service';

@Component({
  selector: 'app-disable-it-portal',
  templateUrl: './disable-it-portal.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class DisableItPortalComponent implements OnInit {
  

  disableITPortalModel: DisableITPortalModel;

  constructor(
    private service: DisableITPortalService,
    private router: Router,
    private toastr: ToastrService,
    private lockAdminMessageService: LockAdminMessageService,
    private loader: LoaderService,
    private translate: TranslateService,
    private sharedService : SharedService
  ) { 
    this.getDisableITPortal();
  }

  ngOnInit() {
  }

  private async getDisableITPortal() {
    try {
      this.loader.show();

      const response = await this.service.getDisableITPortal().toPromise();
      this.sharedService.setAdminSettingsTitle(response, "");
      this.disableITPortalModel = response;      
    } catch (error) {
      this.toastr.error(this.translate.instant('langErrorWhileGettingDisableITportal'));
    } finally {
      this.loader.hide();
    }
  }

  public updateModel(property: string, value: string) {
    this.disableITPortalModel[property].Value = Number(value);
  }

  public async onSubmit(form) {
    try {
      this.loader.show();

      const data = {
        Data: {
          Lock: this.disableITPortalModel.DisablePortalSettings.Value
        }
      };

      const response = await this.service.saveDisableITPortal(data).toPromise();

      if (response) {
        if (response.Status === true) {
          this.lockAdminMessageService.setUpLockAdminMessage();
          this.toastr.success(response.Message);
        } else if (response.Status === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langErrorWhileSavingDisableITportal'));
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langErrorWhileSavingDisableITportal'));
    } finally {
      this.loader.hide();
    }
  }

}
