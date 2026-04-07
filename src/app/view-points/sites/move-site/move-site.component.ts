import { Component, Input, ViewChild, OnInit, EventEmitter, ElementRef, Output, ViewEncapsulation, AfterViewChecked } from '@angular/core';
import { Router } from '@angular/router';
import { SitesService } from '../sites.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { SharedService } from '../../../shared/shared.service';
import { ToastrService } from 'ngx-toastr';
import { CompanyDashboardService } from '../../../portal/company-dashboard/company-dashboard.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'move-site',
  styleUrls: ['../../../portal/portal.style.scss'],
  templateUrl: './move-site.template.html',
  encapsulation: ViewEncapsulation.None
})

export class MoveSiteComponent implements OnInit {
  
  @ViewChild('moveSiteModal', { static: true }) moveSiteModal: ModalDirective;
  @Output() modalDelete: EventEmitter<any> = new EventEmitter<any>();
  @Output() modalDeleteMultiple: EventEmitter<any> = new EventEmitter<any>();

  SiteID: any = "";
  ClientID: any = "";
  moveText: string = "";
  moveNote: string = "";
  moveSites: any = [];
  moveSiteId: any = "";
  moveSiteError: boolean = false;
  moveMultiple: boolean = false;

  constructor(
    private storageManager: LocalStoreManager, 
    private toastr: ToastrService, 
    private sharedService: SharedService, 
    private CompanyDashboardService: CompanyDashboardService,
    private router: Router,
    protected sitesService: SitesService,
    private translate: TranslateService,) {
    
  }

  ngOnInit() {
    
  }

  show(siteId, clientId, response,moveMultiple = false) {
    this.SiteID = siteId;
    this.ClientID = clientId;
    this.moveSites = [];
    this.moveNote = response.Note;
    this.moveText = response.MoveText;
    this.moveMultiple = moveMultiple;
    this.moveSites.push({
      label: "Select site to move",
      value: ""
    });

    response.SitesToMove.forEach((item: any) => {
      this.moveSites.push({
        label: item.SiteName,
        value: item.SiteID
      });
    });

    this.moveSiteModal.show();
  }

  confirmDeleteMoveSite() {
    if (this.moveMultiple) {
      this.sharedService.massDelete("Site", this.SiteID.join('-'),true,this.ClientID,this.moveSiteId).subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langSuccess'));
            this.modalDeleteMultiple.emit();
            this.moveSiteModal.hide();
          }
          else {
            this.toastr.error(this.translate.instant('langSiteDeleteError'));
          }
        }
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langSiteDeleteError'));
      });
    }
    else {
      this.sitesService.deleteSite(this.SiteID, this.ClientID, this.moveSiteId).subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langSiteDeleteSuccess'));
            this.modalDelete.emit();
            this.moveSiteModal.hide();
          }
          else {
            this.toastr.error(this.translate.instant('langSiteDeleteError'));
          }
        }
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langSiteDeleteError'));
      });
    }
    
  }

  moveDeleteSite() {
    if (this.moveSiteId == "" || this.moveSiteId == null)
      this.moveSiteError = true;
    else {
      this.moveSiteError = false;
      this.confirmDeleteMoveSite();
    }
  }

  closeDeleteSite() {
    this.moveSiteModal.hide();
  }

  get documentBody() {
    return document.body;
  }

}
