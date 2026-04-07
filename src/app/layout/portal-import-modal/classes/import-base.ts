import { Injector, OnDestroy, ViewChild, Directive } from '@angular/core';
import { PortalImportService } from '../services/portal-import.service';
import { ImportRequest } from '../models/requests/import-request';
import { Subject, Subscription, BehaviorSubject, of } from 'rxjs';
import { concatMap, tap, filter, catchError } from 'rxjs/operators';
import { ImportStateSuccessResponse } from '../models/responses/import-state-success-response';
import { ConfirmUploadedDataResponse } from '../models/responses/confirm-uploaded-data-response';
import { HeaderErrorResponse } from '../models/responses/header-error-response';
import { FileNeededErrorResponse } from '../models/responses/file-needed-error-response';
import { PortalModalStateService } from '../services/portal-modal-state.service';
import { FileDropComponent } from './../../../shared/components/file-drop/file-drop.component';
import { SelectListItem } from './../../../feature-modules/time-tracker/models/select-list-item';
import { CompanyItem } from './../../../feature-modules/time-tracker/models/company-item';
import { ImportKey } from '../models/import-key';
import { KEYS } from './../../../services/keys';
import { LocalStoreManager } from './../../../services/local-store-manager.service';
import { HttpErrorResponse } from '@angular/common/http';
import { SharedService } from '../../../shared/shared.service';
import { AppConfig } from '../../../app.config';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

type ImportSteps = 'ask-admin-errors' | 'upload' | 'upload-errors' | 'upload-header-errors' | 'confirm' | 'confirm-errors' | 'files-needed';


@Directive()
export class ImportBase implements OnDestroy {
  protected _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  @ViewChild('logUploadInput', { static: true }) logUploadInput: FileDropComponent;

  public importStep: ImportSteps = 'upload';

  public isLoading = false;

  protected subscriptions = new Subscription();

  protected importRequest: ImportRequest;

  public importLogRequest: ImportRequest;

  public logImportSuccess: string;
  public logImportError: string;

  public boolKeyField: boolean = false;

  protected importtoastr: ToastrService;
  private impoertranslate: TranslateService;

  private _confirmUploaded$ = new Subject();

  private _confirmUploadedRequest$ = this._confirmUploaded$
    .pipe(
      tap(() => {
        this.isLoading = true;
        this._cleanConfirmationSubjectsData();
      }),
      concatMap(
        () => this.portalImportService.confirmUploaded(this.importRequest.type)
      ),
      tap(() => {
        this.isLoading = false
      })
    );

  private _loadInfo$ = new Subject();

  private _loadInfoStartRequest$ = this._loadInfo$
    .pipe(
      tap(() => {
        this.isLoading = true;
        this._cleanConfirmationSubjectsData();
      }),
      concatMap(
        () => this.portalImportService.generalInfo(this.importRequest.type)
      ),
      tap((response) => {

        this.isLoading = false

        if (response.Success == false) {
          this.importtoastr.error(response.Message);
        }
      })
    );

  private _startImport$ = new Subject();

  private _startImportRequest$ = this._startImport$
    .pipe(
      tap(() => {
        this.isLoading = true;
      }),
      concatMap(
        () => this.portalImportService.importFile(this.importRequest.type, this.importRequest.overwrite,this.importRequest.isCompanyImport)
      ),
      tap((response) => {
        this.isLoading = true;

        if (!(response instanceof HttpErrorResponse)) {
          this._cleanConfirmationSubjectsData();
        }
        localStorage.setItem('init', localStorage.getItem('type'))

      })
    );

  // STEP 1 - General File ImportPage info
  public uploadData$ = new BehaviorSubject<ImportStateSuccessResponse>(new ImportStateSuccessResponse());
  public uploadDataNotReady$ = new BehaviorSubject<{ Error: string }>({ Error: null });

  // STEP 2 - Upload new file
  public startFileUploading$ = new Subject();

  // STEP 3 - Confirm uploaded data
  public confirmData$ = new BehaviorSubject<ConfirmUploadedDataResponse[]>([]);
  public confirmDataErrors$ = new BehaviorSubject<any[]>([]);
  public confirmDataHeaderErrors$ = new BehaviorSubject<HeaderErrorResponse[]>([]);
  public filesNeeded$ = new BehaviorSubject<string[]>([]);
  public fileNeedsUpload$ = new BehaviorSubject<FileNeededErrorResponse>(new FileNeededErrorResponse());

  // STEP 4 - Import uploaded data
  public startImport$ = new Subject();
  public noImportDataError$ = new BehaviorSubject(false);
  public importError$ = new BehaviorSubject<string>('');

  public uploading: boolean;
  public uploadedFiles: string[] = [];

  //  Uploadlog file
  public startLogFileUploading$ = new Subject();

  protected fileUploadKey: string;

  private _portalModalStateService = this._injector.get(PortalModalStateService);
  protected portalImportService = this._injector.get(PortalImportService);
  protected storageManager = this._injector.get(LocalStoreManager);
  private sharedService = this._injector.get(SharedService);
  protected appConfig = this._injector.get(AppConfig);

  protected sitesrID = 'SiteList';

  /**
   * ---
   */

  public sites: SelectListItem<{ SiteID: number; Name: string; }>[] = [];

  public contacts: SelectListItem<{ ContactType: string; ContactTypeID: number; }>[] = [];

  public accounts: SelectListItem<{ AccountType: string; AccountTypeID: number; }>[] = [];

  public selectedSiteID;

  public blockActions: boolean;

  public company: SelectListItem<CompanyItem>;

  public agentName: string;

  public noEmail: boolean;

  public quite: boolean;

  public contactTypeID;

  public accountTypeID;

  public importKeysList: ImportKey[] = [];

  public user$ = new BehaviorSubject<any>({});

  public defaultPasswordType: string = "AD Password";

  public excludeUserNames: string = "";

  public excludeEmails: string = "";

  public distinguishedName: string = "";

  public serviceAccountDistinguishedName: string = "";

  public encryptionKey: string = "";

  public updateContactTypeForExistingContact: boolean;

  public updateAccountTypeForExistingAccount: boolean;

  get noEmailValue(): string {
    return this.noEmail ? '1' : '0';
  }

  get updateContactTypeForExistingContactValue(): string {
    return this.updateContactTypeForExistingContact ? '1' : '0';
  }

  get updateAccountTypeForExistingAccountValue(): string {
    return this.updateAccountTypeForExistingAccount ? '1' : '0';
  }

  get Quite(): string {
    return this.quite ? '1' : '0';
  }

  get validAgentDownload(): boolean {
    return this.selectedSiteID && !this.blockActions && !!this.company && !!this.agentName && this.contactTypeID;
  }

  constructor(private _injector: Injector) {
    this.importtoastr = this._injector.get(ToastrService);
    this.impoertranslate = this._injector.get(TranslateService);
    this.portalImportService = _injector.get(PortalImportService);
    this._portalModalStateService = _injector.get(PortalModalStateService);

    this.user$.next(this.storageManager.getDataObject<any>(KEYS.CURRENT_USER));

    const loadInfoSubscription = this._loadInfoStartRequest$.subscribe(
      response => {
        if (response['Error']) {
          this.importStep = 'ask-admin-errors';
          this.importError$.next(response['Error']);
          return;
        }

        this.uploadData$.next(response);
        this.uploadDataNotReady$.next({ Error: null });
      },
      err => {
        this.uploadData$.next(new ImportStateSuccessResponse());
        this.uploadDataNotReady$.next(err);
      }
    );

    const uploadDocumentSubscription = this.startFileUploading$
      .pipe(
        tap(() => {
          this.isLoading = true;
          this._cleanConfirmationSubjectsData();
        }),
        concatMap(() => this.portalImportService.uploadDocument(this.uploadData$.value.importPath, this.importRequest.file)),
        tap(() => this.isLoading = false)
      )
      .subscribe((response) => {
        if (response.length) {
          this.confirmDataHeaderErrors$.next(response.filter(data => data.HeaderError).map(error => error.HeaderError.split(':')));
        }

        if (response.error) {
          this.confirmDataErrors$.next([response.error.split(':')]);
        }

        if (this.confirmDataHeaderErrors$.value.length) {
          this.importStep = 'upload-header-errors';
        } else if (this.confirmDataErrors$.value.length) {
          this.importStep = 'upload-errors';
        } else {
          this._confirmUploaded$.next();
        }

      });

    const uploadLogSubscription = this.startLogFileUploading$
      .pipe(
        tap(() => {
          this.isLoading = true;
          this._cleanConfirmationSubjectsData();
        }),
        concatMap(() => this.portalImportService.uploadLogs(this.importLogRequest.file, { saveto: 'disk' })),
        filter(response => {
          let continueRequest = response.Upload === "Success" ? true : false;
          if (continueRequest) {
            this.logImportError = '';
            this.logImportSuccess = 'Log file was succefully imported.';
          } else {
            this.logImportSuccess = '';
            this.logImportError = response.error || 'Error happened.';
            this.logUploadInput.cancelFile();
            this.isLoading = false;
          }

          return continueRequest;
        })
      )
      .subscribe(() => {
        this.logUploadInput.cancelFile();
        this.isLoading = false;
      }, ({ error }) => {
        this.logImportError = error || 'Error happened.';
        this.logUploadInput.cancelFile();
        this.isLoading = false;
      });

    const loadConfirmationSubscription = this._confirmUploadedRequest$.subscribe(
      response => {
        if (response && response.error) {
          this.confirmDataErrors$.next([response.error]);
        } else if (response) {
          this.confirmData$.next(response.filter(data => !data.Error && !data.HeaderError));
          this.confirmDataErrors$.next(response.filter(data => data.Error).map(error => error.Error.split(':')));
          this.confirmDataHeaderErrors$.next(response.filter(data => data.HeaderError).map(error => error.HeaderError.split(':')));
          this.filesNeeded$.next(response.filter(data => data.FileNeeded).map(data => data.FileNeeded));
        } else {
          this.confirmDataErrors$.next([['Error', 'Server response is empty']]);
        }

        this.fileNeedsUpload$.next({ FileNeeded: null });

        if (this.confirmDataErrors$.value.length) {
          this.importStep = 'upload-errors';
        } else if (this.confirmDataHeaderErrors$.value.length) {
          this.importStep = 'upload-header-errors';
        } else if (this.filesNeeded$.value.length) {
          this.importStep = 'files-needed';
        } else {
          this.importStep = 'confirm';
        }

      },
      err => {
        this.confirmData$.next([]);
        this.fileNeedsUpload$.next(err);
      }
    );

    const importRequestSubscription = this._startImportRequest$.subscribe(
      response => {
        this.isLoading = false

        if (response['ok'] === false) {
          this.noImportDataError$.next(true);

          return;
        }

        if (response.Import === 'NoData') {
          this.noImportDataError$.next(true);
        } else {
          this.noImportDataError$.next(false);
        }

        if (response['Error']) {
          this.importStep = 'ask-admin-errors';
          this.importError$.next(response['Error']);
        } else {
          this._portalModalStateService.successfulImport$.next(true);
        }


      },
      err => {

      }
    );

    this.subscriptions.add(loadInfoSubscription);
    this.subscriptions.add(uploadDocumentSubscription);
    this.subscriptions.add(loadConfirmationSubscription);
    this.subscriptions.add(importRequestSubscription);
    this.subscriptions.add(uploadLogSubscription);
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  public async fileAddedToList(file: File) {
    this.uploading = true;
    const response = await this.portalImportService.uploadExtraFiles(this.fileUploadKey, file).toPromise();

    if (response) {
      this.uploadedFiles.push(file.name);
      this.uploading = false;

      const filesLeft = this.filesNeeded$.value.filter(fileNeeded => !this.uploadedFiles.find(name => name.toLowerCase() === fileNeeded.toLowerCase()));

      this.filesNeeded$.next(filesLeft);

      if (!filesLeft.length) {
        // do actions after all files uploaded
        this.loadConfirmation();
      }
    }
    else {
      this.uploading = false;
    }
  }

  public confirmImport(chkOverwrite, isCompanyImport : boolean = false) {
    this.importRequest.overwrite = chkOverwrite;
    this.importRequest.isCompanyImport = isCompanyImport;
    this._startImport$.next();
  }

  public fileAdded(file: File) {
    this.importRequest.file = file;
  }

  public loadInfo() {
    this._loadInfo$.next();
  }

  public loadConfirmation() {
    this._confirmUploaded$.next();
  }

  public startImport() {
    this.startImport$.next();
  }

  public goBack() {
    this._portalModalStateService.popupStep$.next(0);
  }

  public startUploading() {
    this.startFileUploading$.next();
  }

  public logFileAdded(file: File) {
    this.importLogRequest.file = file;
  }

  public startLogUploading() {
    this.startLogFileUploading$.next();
  }

  public clearData() {
    this.importRequest.file = null;
  }

  public getSites(clientID: string) {
    this.sites = [];
    this.blockActions = true;
    this.portalImportService.sitesList(clientID, this.sitesrID)
      .subscribe(response => {
        this.sites = response.map(v => ({
          id: v.SiteID,
          text: v.Name
        }));

        this.selectedSiteID = this.sites[0] && this.sites[0].id;
        this.blockActions = false;
      });
  }

  public getContacts() {
    this.blockActions = true;
    this.portalImportService.contactsList()
      .subscribe(response => {
        this.contacts = response.map(v => ({
          id: v.ContactTypeID,
          text: v.ContactType
        }));

        this.contactTypeID = this.contacts[0] && this.contacts[0].id;
        this.blockActions = false;
      });

  }

  public getAccountTypes() {
    this.blockActions = true;
    this.portalImportService.accountList()
      .subscribe(response => {
        this.accounts = response.map(v => ({
          id: v.AccountTypeID,
          text: v.AccountType
        }));

        this.accountTypeID = this.accounts[0] && this.accounts[0].id;
        this.blockActions = false;
      });

  }

  private _cleanConfirmationSubjectsData() {
    this.confirmData$.next([]);
    this.confirmDataErrors$.next([]);
    this.confirmDataHeaderErrors$.next([]);
    this.fileNeedsUpload$.next(new FileNeededErrorResponse());
    this.uploadDataNotReady$.next({ Error: null });
  }

}
