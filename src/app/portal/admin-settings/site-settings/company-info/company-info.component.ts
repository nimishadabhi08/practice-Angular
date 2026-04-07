import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { CompanyInfoService } from './service/company-info.service';
import { Router } from '@angular/router';
import { CompanyInfo, Company, SiteAdminItem, ReportingLogo } from './models/company-info.model';
import { LoaderService } from '../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { SharedService } from '../../../../shared/shared.service';

@Component({
  selector: 'app-company-info',
  templateUrl: './company-info.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class CompanyInfoComponent implements OnInit {
  
  companyInfo: CompanyInfo;
  selectedCompany: any;
  domainName: string;
  siteAdminList: any[] = []; // main site admin dropdown
  selectedSiteAdmin: SiteAdminItem;
  reportingLogoList: any[] = []; // reporting logo dropdown
  selectedReportingLogo: ReportingLogo;
  clientID: string = "0";

  constructor(
    private toastr: ToastrService,
    private service: CompanyInfoService,
    private _sharedService: SharedService,
    private router: Router,
    private loader: LoaderService,
    private translate: TranslateService
  ) { 
    this.getCompanyInfo();
  }

  ngOnInit() {
  }

  private async getCompanyInfo() {
    try {
      this.loader.show();

      const companyInfoResponse = await this.service.getCompanyInfo().toPromise();

      this._sharedService.setAdminSettingsTitle(companyInfoResponse, this.translate.instant('langCompanyInfo'));

      this.handleCompanyInfoResponse(companyInfoResponse);

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingCompanyInfoError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  private handleCompanyInfoResponse(response) {
    this.companyInfo = response;
    // Set up the companyList dropdown and the selected one
    this.companyInfo.CompanyID.Options[0].RadioOptions.forEach((company: Company) => {
      if (company.Selected) {
        this.clientID = company.ClientID;
        this.selectedCompany = {
          clientId: company.ClientID,
          clientName: company.ClientName,
          name: company.ClientName,
          icon: "fa fa-company",
          id: company.ClientID,
          itemType: "Company",
          url: "app/companies",
        };
      }
    });

    // Domain name
    this.domainName = this.companyInfo.DomainName.Text;

    // Set up the siteAdminList dropdown and the selected one
    this.companyInfo.SiteAdmin.Options[0].RadioOptions.forEach((siteAdmin: SiteAdminItem) => {
      this.siteAdminList.push({
        label: siteAdmin.UserFullName,
        value: siteAdmin.UserID
      });

      if (siteAdmin.Selected) {
        this.selectedSiteAdmin = siteAdmin;
      }
    });


    // Set up the reportingLogoList dropdown and the selected one
    this.companyInfo.Logo.Options[0].RadioOptions.forEach((logo:any) => {
      if (logo.DocumentID == 0)
        logo.DocumentID = '0'

      this.reportingLogoList.push({
        label: logo.Logo,
        value: logo.DocumentID
      });

      if (logo.Selected) {
        this.selectedReportingLogo = logo;
      }
    });

    if (this.selectedReportingLogo === undefined) {
      this.selectedReportingLogo = this.companyInfo.Logo.Options[0].RadioOptions.find(obj => obj.DocumentID === '0');
    }
  }

  public async onSubmit(form) {
    try {
      if (!this.selectedCompany || this.selectedCompany.clientId === 0 || this.selectedCompany.clientId === '0')
        this.toastr.error(this.translate.instant('langPleaseselectacompany'));
      else {
        this.loader.show();

        const data = {
          Data: {
            CompanyID: this.selectedCompany.clientId,
            DomainName: this.domainName,
            SiteAdmin: this.selectedSiteAdmin.UserID,
            Logo: this.selectedReportingLogo.DocumentID
          }
        };

        const response = await this.service.save(data).toPromise();
        if (response) {
          if (response.Success === true) {
            this.toastr.success(response.Message);
          } else {
            this.toastr.error(this.translate.instant('langSavingCompanyInfoError'));
          }
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingCompanyInfoError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

}
