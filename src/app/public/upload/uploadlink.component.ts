import { Component, EventEmitter, HostBinding, Input, OnInit, Output, ViewChild, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import { CookieService } from 'ngx-cookie-service';
import { SidebarService } from '../../public-layout/sidebar/sidebar.service';
import { Title } from '@angular/platform-browser';
import { RepositionScrollStrategy } from '@angular/cdk/overlay';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { DropzoneConfigInterface } from 'ngx-dropzone-wrapper';
import { AppConfig } from '../../app.config';
import { PublicService } from '../public.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

declare let jQuery: any;

@Component({
  selector: 'app-public-uploadlink',
  templateUrl: './uploadlink.template.html',
  styleUrls: ['../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})

export class UploadLinkComponent implements OnInit {

  private readonly API_URL = this._config.config.apiURL;
  config: any;
  files: File[] = [];
  uploadConfig: DropzoneConfigInterface = {
    // Change this to your upload POST address:
    url: this.API_URL + '/public/?rID=UploadFolderFiles&Permalink=' + GlobalConstants.permalink,
    maxFilesize: 50
  };

  isEncryptionKeyRequired: boolean;

  errorResponse: any;
  loading: boolean;
  folderResponse: any;

  constructor(
    private _config: AppConfig,
    private route: ActivatedRoute,
    private cookieService: CookieService,
    private sideBarService: SidebarService,
    public router: Router,
    private service: PublicService,
    private storageManager: LocalStoreManager,
    private toastr: ToastrService,
    private titleService: Title,
    private translate: TranslateService) {

    this.config = _config.getConfig();

    if (GlobalConstants.permalink == "" || GlobalConstants.permalink == null) {
      this.router.navigate(['/login']);
    }

    this.getFolderDetails();
  }

  ngOnInit(): void {

  }

  public async getFolderDetails(isSubmit = false) {
    try {

      this.loading = true;

      const response = await this.service.getPublicFolder().toPromise();

      this.folderResponse = response;

      if (response.Success === false) {
        this.loading = false;

        if (isSubmit)
          this.toastr.error(response.Message);

        if (response.hasOwnProperty("EncryptionKey")) {
          this.isEncryptionKeyRequired = true;
        }
      }
      else {
        this.isEncryptionKeyRequired = false;
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingPublicFolderError'));
      throw error;
    } finally {
      this.loading = false;
    }
  }

  public onUploadInit(args: any): void {
    console.log('onUploadInit:', args);
  }

  public onUploadError(args: any): void {
    var response = JSON.parse(args[1]);
    if (response.Success === false) {
      if (response.hasOwnProperty("EncryptionKey")) {
        this.folderResponse = response;
        this.isEncryptionKeyRequired = true;
      }
    }
  }

  public onUploadSuccess(args: any): void {
    console.log('onUploadSuccess:', args);
  }
}
