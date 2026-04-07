import { Component, OnInit, ViewChild, Output, EventEmitter, HostListener } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { LayoutService } from '../layout.service';
import { Router } from '@angular/router';
import { KEYS } from '../../services/keys';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { Observable, Subject } from 'rxjs';
import { debounceTime, switchMap, take } from 'rxjs/operators';
import { SharedService } from '../../shared/shared.service';
import { SearchResultComponent } from '../sidebar/search-result/search-result.component';
import { SearchResult } from '../../shared/models/search-result.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { LoaderService } from '../../components/loader/loader.service';

@Component({
  selector: 'widget-setting',
  templateUrl: './widget-setting.template.html'
})
export class WidgetSettingComponent implements OnInit {
  @ViewChild('widgetSettingModal') widgetSettingModal: ModalDirective;
  @ViewChild('searchResult') searchResult: SearchResultComponent;
  @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

  // Hide and clear results on clickout
  @HostListener('document:mousedown', ['$event']) onDocumentClick(event: MouseEvent): void {
    if (!(<HTMLElement>event.target).classList.contains('sidebar-search-input')
      && !(<HTMLElement>event.target).classList.contains('result-list')
      && !(<HTMLElement>event.target).classList.contains('result-list-item')
      && !(<HTMLElement>event.target).classList.contains('search-result-item')
      && !(<HTMLElement>event.target).classList.contains('remove-result-item')
      && !(<HTMLElement>event.target).classList.contains('remove-result-item-icon')
      && !(<HTMLElement>event.target).classList.contains('search-result-container')) {
      this.searchResults = null;
    }
  }

  showDialog: boolean = false;
  layout: any = {
    notes: true,
    criticalObjects: false,
    expirations: false,
    changeHistory: false,
    synopsis: true,
    userActivity: false,
    recentActivity: false,
    outOfService: false,
    interactions: false,
    followUps: false,
    recentLogins: false,
    pwdChanges: false,
    templates: false,
    recentItems: false,
    scoreboard: false,
    logsFeed:false
  };
  loading: boolean = false;
  user: any;
  companies$: Observable<any[]>;
  searchCompanies = new Subject<string>();
  searchResults: SearchResult[];
  searchTerm: string;
  defaultCompany: any;
  isHideScoreboard: boolean = false;
  constructor(
    private layoutService: LayoutService,
    private router: Router,
    private storageManager: LocalStoreManager,
    private sharedService: SharedService,
    private toastr: ToastrService,
    private translate: TranslateService,
    private loader: LoaderService,
  ) {
  }

  ngOnInit(): void {
    this.subscribeSearchCompanies();
    
    // Load user
    try {
      const userStr = localStorage.getItem(KEYS.CURRENT_USER);
      if (userStr) {
        this.user = JSON.parse(userStr);
      }
    }
    catch (err) {
      console.error(err);
    }

    // Get default client id if set
    if (this.user && this.user.DefaultClientID && this.user.DefaultClientID !== '0') {
      this.subscribeGetDefaultCompany(this.user.DefaultClientID);
    }

    this.isHideScoreboard = this.sharedService.hideScoreboard();
  }

  subscribeGetDefaultCompany(clientId: number) {
    if (clientId) {
      this.sharedService.getCompany(clientId, 'View', clientId).subscribe((company) => {
        this.searchTerm = company.clientname;
        this.defaultCompany = company;
      });
    }
  }

  subscribeSearchCompanies() {
    this.companies$ = this.searchCompanies.pipe(
      debounceTime(1000),
      switchMap((filter: string) => this.sharedService.search(filter, null, 'Company'))
    );

    this.companies$.subscribe((results: any) => {
      this.searchResults = results;
    });
  }

  show() {
    this.user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    const widgetSettings = typeof this.user.widgetSettings === 'string' ? JSON.parse(this.user.widgetSettings) : this.user.widgetSettings; 
    if (widgetSettings)
      this.layout = widgetSettings;
    this.showDialog = true;
  }

  close() {
    this.showDialog = false;
    this.loader.hide();
  }

  save() {
    this.loader.show();
    this.layout = Object.keys(this.layout)
    .reduce((o, key) => {
      this.layout[key] == true && (o[key] = this.layout[key]);
      return o;
    }, {});
    this.user.widgetSettings = this.layout;
    
    localStorage.setItem('current_user', JSON.stringify(this.user));

    this.close();
    const pathname = window.location.pathname;
    const startsWith = pathname.startsWith("/v4");
    let location = pathname;
    if (startsWith) {
      location = pathname.replace("/v4", '');
    }
    const type = location.split("/")[2];

    this.layoutService.saveAllSettings(this.user.widgetSettings).subscribe(response => {
      if (response) {
        if (location) {
          this.router.navigateByUrl(`/app/${type == 'companies' ? type : type + 's'}`, { skipLocationChange: true }).then(() =>
            this.router.navigate([location]));
        }
      }
    }, error => {
      console.log(error);
    });
  }

  onInput(e: any) {
    this.searchCompanies.next(e.target.value);
  }

  setDefaultCompany(result: SearchResult) {
    if (result.itemType === 'Company') {
      this.layoutService.setDefaultCompany(result.clientId).pipe(
        take(1)
      ).subscribe((res) => {
        if (res && res.status && res.status === 'success') {
          // Clear results after successfuly setting default company.
          this.searchResults = null;
          this.user.DefaultClientID = result.clientId.toString();
          try {
            this.subscribeGetDefaultCompany(parseInt(result.clientId));
            this.toastr.success(this.translate.instant('langSetDefaultCompanySuccess'));
          }
          catch (err) {
            this.toastr.warning(this.translate.instant('langSetDefaultCompanyError'));
          }
        }
        else {
          this.toastr.warning(this.translate.instant('langSetDefaultCompanyError'));
        }
      },
      (err) => {
        console.error(err);
        this.toastr.error(this.translate.instant('langSetDefaultCompanyError'));
      });
    }
  }

  removeDefaultCompany() {
    // Set default company as 0 means that this is cleared
    this.layoutService.setDefaultCompany('0').pipe(
      take(1)
    ).subscribe((result) => {
      if (result && result.status && result.status === 'success') {
        // Clear results after successfuly setting default company.
        this.searchResults = null;
        this.toastr.success(this.translate.instant('langRemoveDefaultCompanySuccess'));
        this.user.DefaultClientID = '0';
        this.defaultCompany = null;
        this.searchTerm = '';
      }
      else {
        this.toastr.warning(this.translate.instant('langRemoveDefaultCompanyError'));
      }
    },
    (err) => {
      console.error(err);
      this.toastr.error(this.translate.instant('langRemoveDefaultCompanyError'));
    });
  }

  isDisable(type) {
    const currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    var generalDisableFeatures = "";

    if (currentUser && currentUser.GeneralDisabledFeatures)
      generalDisableFeatures = currentUser.GeneralDisabledFeatures;

    if (generalDisableFeatures.includes(type))
      return true;

    return false;
  }
}
