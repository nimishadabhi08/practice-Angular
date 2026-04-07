import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { PortalExportService } from './service/portal-export.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { PortalExportModel, PXSetup } from './models/response/portal-export.model';
import { DateFormatService } from '../../../../services/date-format.service';
import { LoaderService } from '../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { SharedService } from '../../../../shared/shared.service';
declare let moment: any;

@Component({
  selector: 'app-portal-export',
  templateUrl: './portal-export.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class PortalExportComponent implements OnInit {
  moment = moment;
  portalExportModel: PortalExportModel;
  dateFormatForMoment: string;

  constructor(
    private service: PortalExportService,
    private router: Router,
    private toastr: ToastrService,
    private _dateFormatService: DateFormatService,
    private loader: LoaderService,
    private translate: TranslateService,
    private sharedService : SharedService
  ) { 
    this.getDateTimeFormat();
  }

  ngOnInit() {
    this.getPortalExport();
  }

  private async getPortalExport() {
    try {
      this.loader.show();

      const response = await this.service.getPortalExport().toPromise();
      this.sharedService.setAdminSettingsTitle(response, "");
      this.portalExportModel = response;
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingPortalExportError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async switchApproved(item: PXSetup) {
    try {
      const data = {
        Data: {
          UserID: item.UserID
        }
      };

      const response = await this.service.switchApproved(data).toPromise();
      
      if (response.Status === true) {
        this.toastr.success(response.Message);
      } else if (response.Status === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langSwitchingApprovedError'));
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSwitchingApprovedError'));
      throw error;
    }
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

}
