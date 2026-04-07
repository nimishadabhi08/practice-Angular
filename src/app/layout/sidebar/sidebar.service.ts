import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { throwError, BehaviorSubject, combineLatest, Observable, of, Subject } from 'rxjs';
import { catchError, map, filter, switchMap, debounceTime, tap, skip } from 'rxjs/operators';
import { Router } from '@angular/router';
import HttpStatusCode from '../../services/http-status-code.enum';
import { AppConfig } from '../../app.config';
import { CurrentCompanyService } from '../../services/current-company.service';
import { KEYS } from '../../services/keys';
import { SweetAlertOptions } from 'sweetalert2';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { ModalsService } from '../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../core/services/modals/default-priorities.enum';
import { ComponenRegistryService } from '../../services/component-registry.service';
import { Helpers } from '../../core/helpers/customHelpers';

@Injectable({
  providedIn: 'root'
})
export class SidebarService {
  config: any;
  // Do not call this manually.
  public manualUpdate = new BehaviorSubject<boolean>(null);
  public login = new BehaviorSubject<boolean>(false);
  public _clientId = new BehaviorSubject(null);
  public _prevClientId: number;
  private leftMenuLoaded: boolean = false;
  private promptedForStaticMenu: boolean = false;
  private staticLeftMenuPresent: boolean = false;
  private staticLeftMenuNotSet: boolean = false;
  public staticLeftMenu = false;
  private _forceRefreshLeftMenu = false;
  
  private _leftMenu$ = combineLatest([this._clientId, this.manualUpdate, this.login])
    .pipe(
      skip(1),
      debounceTime(100),
      filter(([clientId, manualUpdate]) => {
        
        let sendRequest = clientId !== this._prevClientId;
        if (this._forceRefreshLeftMenu)
          sendRequest = true;

        if (manualUpdate === true && this.login['_value'] == true) {
          this.login['_value'] = false;
          return;
        }

        else if (manualUpdate === null && this.login['_value'] == true) {
          sendRequest = true;
          this.manualUpdate.next(false);
        }

        else if (manualUpdate === true) {
          sendRequest = true;
          this.manualUpdate.next(false);
        }

       
       
        if (!sendRequest) {
          this.leftMenuData$.next(this.leftMenuData$.value);
        }

        

        return sendRequest;
      }),
      tap(([clientId]) => {
        this._prevClientId = clientId;
      }),
      map(([clientId]) => {
        // Gets if the menu should be refreshed from localStorage.
        const shouldRefreshLeftMenuStr = localStorage.getItem(KEYS.SHOULD_REFRESH_LEFT_MENU);
        let shouldRefreshLeftMenu = shouldRefreshLeftMenuStr && shouldRefreshLeftMenuStr === 'true' ? true : false;
        // Obtain current_user property from localStorage.
        const currentUserStr = localStorage.getItem(KEYS.CURRENT_USER);
        let currentUser: any = {};
        if (currentUserStr) {
          try {
            currentUser = JSON.parse(currentUserStr);
          }
          catch (err) {
            console.warn(err);
          }
        }
       // Sets the Refresh=1 queryParam to send to backend, only if selected by changes or the left menu hasn't been loaded.
        // Never include the ClientID parameter if staticLeftMenu property on current_user is set to 'true'.
        var setting = localStorage.getItem('login_setting') ? JSON.parse(localStorage.getItem('login_setting')):'';
      //  if (setting && setting['NewNavigationMenu'])
         if (1 == 1)
          return `${this.API_URL}${'/menu/?rID=NavigationMenu'}${clientId && 1==1 ? `&ClientID=${clientId}` : ''}${shouldRefreshLeftMenu || this.leftMenuLoaded === false ? '&Refresh=1' : ''}`;
        else
        return `${this.API_URL}${'/menu/?rID=LeftMenu'}${clientId && !(currentUser && (currentUser.staticLeftMenu === 'true' || currentUser.staticLeftMenu === true)) ? `&ClientID=${clientId}` : ''}${shouldRefreshLeftMenu || this.leftMenuLoaded === false ? '&Refresh=1' : ''}`;
      }),
      switchMap((endpoint: string) => {
        // Obtain current_user property from localStorage.
        const currentUserStr = localStorage.getItem(KEYS.CURRENT_USER);
        let currentUser: any = {};
        if (currentUserStr) {
          try {
            currentUser = JSON.parse(currentUserStr);
          }
          catch (err) {
            console.warn(err);
          }
        }

        const staticLeftMenu = false;
        //const staticLeftMenu = currentUser && (currentUser.staticLeftMenu === 'true' || currentUser.staticLeftMenu === true);
        this.staticLeftMenu = staticLeftMenu;

        if (currentUser && currentUser.staticLeftMenu === null || currentUser.staticLeftMenu === undefined || currentUser.staticLeftMenu.length === 0) {
          this.staticLeftMenuNotSet = true;
        }

        // Gets if the staticLeftMenu is present on the login data.
        // This is to ensure that the backend has the ability to update this parameter.
        // Otherwise, we won't show the prompt.
        if (currentUser && currentUser.hasOwnProperty('staticLeftMenu')) {
          this.staticLeftMenuPresent = true;
        }

        // Only allow requests to the leftMenu endpoint if left menu is not static or only once if the menu has been already loaded.
        // In the worst case scenario, the staticLeftMenu is not present and we should always request it as normally.
        const shouldRequestLeftMenu = staticLeftMenu === false || (this.leftMenuLoaded === false && staticLeftMenu === true);

        if (shouldRequestLeftMenu || this.staticLeftMenuPresent === false) {

          var setting = localStorage.getItem('login_setting') ? JSON.parse(localStorage.getItem('login_setting')) : '';
          if (1 == 1) {
          //if (setting && setting['NewNavigationMenu']) {
            var sideBar = this._componenRegistryService.getComponent('app-sidebar');
            if (sideBar) {
              sideBar.setMenuFromLocalstorage();
            }
          }

          return this.http.get<any>(endpoint, this.getRequestHeaders()).pipe(
            tap(() => endpoint.includes('Refresh=1') ? localStorage.removeItem(KEYS.SHOULD_REFRESH_LEFT_MENU) : ''),
            tap(() => this.leftMenuLoaded = true),
          );
        }
        else {
          return of(null);
        }
      }),
      tap(() => {
        // Here we prompt the user for enable/disable the staticMenu option
        // Only if the staticMenu option is null and the staticLeftMenu option in login is present.
        if (this.staticLeftMenuNotSet === true && this.promptedForStaticMenu === false && this.staticLeftMenuPresent) {
          this.promptForStaticMenu();
        }
      }),
      catchError(err => {
        return throwError(err);
      })
    );

  public leftMenuData$ = new BehaviorSubject(null);
  public leftMenuLoadPreviousData$ = new BehaviorSubject(null);
  public isAdd$ = new BehaviorSubject(null);
  public triggerRestoreActivity = new Subject();
  constructor(
    private currentCompanyService: CurrentCompanyService,
    private _config: AppConfig,
    private _componenRegistryService: ComponenRegistryService,
    protected http: HttpClient,
    public router: Router,
    private translate: TranslateService,
    private toastr: ToastrService,
    public modals: ModalsService,
    public helper: Helpers
  ) {
    this.config = _config.getConfig();

    this._leftMenu$
      .subscribe((response) => {
        if (!this.helper.skipRefereshSideBar) {
          this.leftMenuData$.next(response);
        } else {
          this.triggerRestoreActivity.next();
        }
      });

  }
  private readonly API_URL = this._config.config.apiURL;

  /**
   * Prompts the user to set left menu option when the staticLeftMenu property on the currentUser is null.
   * This modal can be dismissable, so user can choose to cancel (by clicking outside or by escape key).
   * Additionally, if the user is admin then offer the option to set as the default for all users.
   */
  async promptForStaticMenu() {
    this.promptedForStaticMenu = true;
    //try {
    //  const currentUserStr = localStorage.getItem(KEYS.CURRENT_USER);
    //  const currentUser = JSON.parse(currentUserStr);

    //  let swalOptions: SweetAlertOptions = {
    //    title: this.translate.instant('langPromptStaticMenuTitle'),
    //    text: this.translate.instant('langPromptStaticMenuBody'),
    //    icon: 'question',
    //    showCancelButton: false,
    //    showDenyButton: true,
    //    confirmButtonText: this.translate.instant('langPromptStaticMenuStatic'),
    //    denyButtonText: this.translate.instant('langPromptStaticMenuDynamic'),
    //    footer: '<a href="http://kb.siportal.com/?U=ZfVyKuUK" target="_blank">KB - Static and Dynamic Left Menu</a>',
    //    customClass: {
    //      confirmButton: 'btn btn-success text-white mx-1',
    //      denyButton: 'btn btn-info text-white mx-1'
    //    },
    //    buttonsStyling: false,
    //  };

    //  // Add checkbox for setting to all users if admin
    //  if (currentUser.AccessLevel === 100) {
    //    swalOptions.input = 'checkbox';
    //    swalOptions.inputPlaceholder = this.translate.instant('langPromptStaticMenuCheckbox');
    //    swalOptions.inputValue = 0;
    //    swalOptions.returnInputValueOnDeny = true;
    //  }

    //  // Enqueue the alert to be shown
    //  this.modals.enqueue(swalOptions, DefaultPriorities.STATIC_DYNAMIC_MENU).subscribe(async ({ result, context }) => {
    //    let res: any = null;
    //    let updatedStaticLeftMenu: boolean = false;
    //    if (result.isConfirmed) {
    //      // Set static menu
    //      res = await this.saveUserStaticLeftMenu(true).toPromise();
    //      updatedStaticLeftMenu = true;
    //    }
    //    else if (result.isDenied) {
    //      // Set dynamic menu
    //      res = await this.saveUserStaticLeftMenu(false).toPromise();
    //    }
  
    //    if (res && res.Success) {
    //      // Update the current_user property from localStorage to reflect in all application.
    //      // Avoid asking again to the user if already selected.
    //      const currentUserStr = localStorage.getItem(KEYS.CURRENT_USER);
    //      const currentUser = JSON.parse(currentUserStr);
    //      if (currentUser) {
    //        currentUser.staticLeftMenu = updatedStaticLeftMenu === true ? true : false;
    //        localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(currentUser));
    //      }
  
    //      this.toastr.success(this.translate.instant('langStaticMenuSaved'));
    //    }
    //    else {
    //      this.toastr.warning(this.translate.instant('langStaticMenuError'));
    //    }
  
    //    // Saves for all users if admin selected checkbox
    //    if (currentUser.AccessLevel === 100 && result && result.value && result.value === 1) {
    //      res = await this.saveStaticLeftMenu(updatedStaticLeftMenu).toPromise();
    //      if (res && res.Success) {
    //        this.toastr.success(this.translate.instant('langAdminStaticMenuSaved'));
    //      }
    //      else {
    //        this.toastr.warning(this.translate.instant('langAdminStaticMenuError'));
    //      }
    //    }
    //  });
    //}
    //catch (err) {
    //  console.error(err);
    //  this.toastr.error(this.translate.instant('langStaticMenuError'));
    //}
  }

  /**
   * Force a Left Menu refresh after updating the value on the backend.
   * 
   * @param isStatic if the left menu would be static or not.
   */
  forceLeftMenuRefresh(isStatic?: boolean) {
    let staticLeftMenu = false;

    if (isStatic !== null && isStatic !== undefined) {
      staticLeftMenu = isStatic;
    }
    else {
      const currentUser = this.getCurrentUser();
      if (currentUser && currentUser.staticLeftMenu !== undefined && currentUser.staticLeftMenu !== null) {
        staticLeftMenu = currentUser.staticLeftMenu;
      }
    }

    // If it is static, we should set the shouldRefreshLeftMenu option to 'true' to add the Refresh=1 parameter
    if (staticLeftMenu === true) {
      localStorage.setItem(KEYS.SHOULD_REFRESH_LEFT_MENU, 'true');
    }

    // Clear variable to load again
    this.leftMenuLoaded = false;
    this.manualUpdate.next(true);

  }

  /**
   * Updates the value of the staticLeftMenu option for the user.
   * 
   * @param isStatic sets if left menu should be static or not
   * @returns the response from the backend.
   */
  saveUserStaticLeftMenu(isStatic: boolean) {
    const data = {
      Data: {
        staticLeftMenu: isStatic === true ? 'true' : 'false',
      },
    };

    const endpoint = `${this.API_URL}/admin/submit/sitesettings/?rID=SaveUserStaticLeftMenu`;
    return this.http.post(endpoint, JSON.stringify(data), this.getRequestHeaders()).pipe(
      tap((res: any) => {
        try {
          if (res && res.Success) {
            // Manually update the current_user localStorage object to allow a
            // left menu refresh
            const currentUserStr = localStorage.getItem(KEYS.CURRENT_USER);
            const currentUser = JSON.parse(currentUserStr);
            if (currentUser) {
              currentUser.staticLeftMenu = isStatic === true ? true : false;
              localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(currentUser));
            }
  
            this.forceLeftMenuRefresh(isStatic);
          }
        }
        catch (err) {
          console.error(err);
        }
      })
    );
  }

  /**
   * Updates the value of the staticLeftMenu option for all the users (admin).
   * 
   * @param isStatic sets if left menu should be static or not
   * @returns the response from the backend.
   */
  saveStaticLeftMenu(isStatic: boolean) {
    const data = {
      Data: {
        staticLeftMenu: isStatic === true ? 'true' : 'false',
      },
    };

    const endpoint = `${this.API_URL}/admin/submit/sitesettings/?rID=SaveStaticLeftMenu`;
    return this.http.post(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }

  /**
   * Gets the current user object from the login response.
   * 
   * @returns the current_user object parsed from the JSON string
   */
  getCurrentUser() {
    let currentUser = null;

    try {
      const currentUserStr = localStorage.getItem(KEYS.CURRENT_USER);
      currentUser = JSON.parse(currentUserStr);
    }
    catch (err) {
      console.error(err);
    }

    return currentUser;
  }

  destroy() {
    this._prevClientId = null;
  }

  getLeftMenu(id?: number, forceRefreshLeftMenu: boolean = false): void {
    this._clientId.next(id);
    this._forceRefreshLeftMenu = forceRefreshLeftMenu;
  }

  handleERROR(error) {
    try {
      if (error.status == HttpStatusCode.UNAUTHORIZED)
        this.router.navigate(['login']);
    } catch (err) { }
    return throwError(error);
  }

  public getAddObjectExternalLinksAdminMenuList() {
    let endpoint  = `${this.API_URL}/menu/?rID=AddObjectExternalLinksAdminMenuList`;
    return this.http.get<any>(endpoint);
  }

  getList(id: number, clientId?: number, queryprms?: any, type?: string, listId?: number): Observable<any> {
    let endpoint = `${this.API_URL}${'/datagrids/'}`;
    if (type)
      endpoint += `?rID=${type}&version=2`;
    if (id)
      endpoint += `${'&TypeID='}${id}`;
    if (listId)
      endpoint += `${'&ListID='}${listId}`;
    if (queryprms)
      endpoint += queryprms;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  // SET HEADERS
  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

  _UpdatePreviousLeftMenu(data) {
    if(data)
      this.leftMenuLoadPreviousData$.next(data);
  }
}

