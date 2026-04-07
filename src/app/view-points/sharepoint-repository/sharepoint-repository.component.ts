import {
  Component,
  OnInit,
  ViewEncapsulation,
  ViewChild,
  ChangeDetectorRef,
  OnDestroy,
  AfterViewChecked
} from '@angular/core';
import { Subject, Subscription } from 'rxjs';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Utilities } from './../../services/utilities';
import { AppConfig } from '../../app.config';
import { TranslateService } from '@ngx-translate/core';
import { PermissionService } from '../../shared/permission-service';
import { SharePointRepositoryService } from './service/sharepoint_repository_service';
import { ToastrService } from 'ngx-toastr';
import { DriveExplorerComponent } from '../../shared/drive-explorer/drive-explorer.component';

@Component({
  selector: 'app-sharepoint-repository',
  templateUrl: './sharepoint-repository.component.html',
  styleUrls: ['./../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})

export class SharePointRepositoryComponent implements OnInit, OnDestroy, AfterViewChecked {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  @ViewChild('driveExplorer', { static: true }) explorer: DriveExplorerComponent;
  private paramsSub: Subscription;
  repositoryId = 0;
  repositoryResponse: any = null;
  loading: boolean = false;

  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    public router: Router,
    protected utilities: Utilities,
    public appConfig: AppConfig,
    public permissionService: PermissionService,
    private service: SharePointRepositoryService,
    private toastr: ToastrService) {


    this.paramsSub = route.params.subscribe(params => {
      this.repositoryId = params['id'] ? params['id'] : 0;

      if (this.repositoryId == 0)
        this.toastr.error(this.translate.instant('langInvalidRepoID'));
      else
        this.getRepository();

    });


  }

  ngOnInit(): void {

  }

  getRepository() {
    
    this.service.getConfiguration(this.repositoryId)
      .subscribe(response => {
        this.explorer.reset();
        if (response) {
          if (response.Status) {
            if (response.Status == false) {
              this.toastr.error(response.Message);
            }
          }
          else {
            try {
              this.repositoryResponse = response;
              this.explorer.loadExplorer(response.Repository.Configuration);
            }
            catch {
              this.toastr.error(this.translate.instant('langLoadingRepoError'));
            }
          }
        }

        this.loading = false;

      }, error => {
        console.log(error);
        this.loading = false;
        this.toastr.error(this.translate.instant('langAccessingDataError'));
      });
  }

  ngOnDestroy() {
    this.paramsSub.unsubscribe();
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  ngAfterViewChecked() {

  }


}
