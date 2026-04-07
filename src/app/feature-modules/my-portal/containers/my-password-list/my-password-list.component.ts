import { Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Table } from 'primeng/table';
import { Subject, Subscription, throwError } from 'rxjs';
import { concatMap, finalize, map, takeUntil } from 'rxjs/operators';
import { PrintListModalComponent } from '../../../../shared/print-list/print-list.component';
import { Utilities } from '../../../../services/utilities';
import { SharedService } from '../../../../shared/shared.service';
import { MyPasswordListModel, PasswordItem } from '../../models/my-password-list/my-password-list.model';
import { MyPasswordListService } from '../../services/my-password-list.service';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { KEYS } from '../../../../services/keys';
import { AddEditPasswordComponent } from '../../components/add-edit-password/add-edit-password.component';
import { FormGroup } from '@angular/forms';
import { ViewCredentialComponent } from '../../components/view-credential/view-credential.component';
import { AppConfig } from '../../../../app.config';
import { ImportPasswordsComponent } from '../../components/import-passwords/import-passwords.component';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ModalsService } from '../../../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../../../core/services/modals/default-priorities.enum';
import { LoaderService } from '../../../../components/loader/loader.service';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-my-password-list',
  templateUrl: './my-password-list.component.html',
  styleUrls: ['../../../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class MyPasswordListComponent implements OnInit, OnDestroy {
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('printListModal') printListModal: PrintListModalComponent;
  @ViewChild('addEditPasswordComponent', { static: true }) addEditPasswordComponent: AddEditPasswordComponent;
  @ViewChild('ViewCredentialComponent', { static: true }) ViewCredentialComponent: ViewCredentialComponent;
  @ViewChild('ImportPasswordsComponent', { static: true }) ImportPasswordsComponent: ImportPasswordsComponent;

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  public loading: boolean = false;
  public currentUser: any;
  public hideDescription: boolean = false;
  public myPasswordListModel: MyPasswordListModel;

  private paramsSub: Subscription;
  private params: Subscription;


  // Table related variables
  public cols: any[];
  public selectedColumns: any[];
  public columns: Array<any> = [
    { field: 'Type', header: 'Type', name: 'Type', sort: 'asc', selected: true, langKey: "langType" },
    { field: 'Description', header: 'Description', name: 'Description', sort: 'asc', selected: true, langKey: "langDescription" },
    { field: 'URL', header: 'URL', name: 'URL', sort: 'asc', selected: true, langKey: "langURL" },
    { field: 'UserName', header: 'Username', name: 'UserName', sort: 'asc', selected: false, langKey: "langUsername" },
    { field: 'Password', header: 'Password', name: 'Password', sort: 'asc', selected: false, langKey: "langPassword" },
    { field: 'credentials', header: 'Credentials', name: 'credentials', selected: true, langKey: "langCredentials" },
    { field: 'Note', header: 'Notes', name: 'Notes', selected: true, langKey: "langNote" },
    { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" }
  ];

  public objectList: any;
  public paginatedObjectList: any;
  public itemsPerPage: number = 25;
  public selectedObjects: any[];
  public filteredObjectList: any;
  public page: number = 1;
  public startPage: number = 0;
  public config: any = {
    paging: true,
    sorting: { columns: this.columns },
    filtering: { filterString: '' },
    className: ['account-table', 'table-striped', 'table-bordered']
  };
  public numPages: number = 1;
  public length: number = 0;
  public perPageList: number[] = [10, 25, 50, 100];
  public hidePortalObjectListOptionsColumn: boolean;

  public isConfirmation: boolean = false;
  public confirmationMessage: string = '';
  public confirmationMessageHeader: string = '';
  public confirmationId: string = '';
  public confirmationType: string = '';
  private objectID: number;
  private passwordID: number;

  language: string = "en";

  constructor(
    private translate: TranslateService,
    private _myPasswordListService: MyPasswordListService,
    private _toastr: ToastrService,
    private _sharedService: SharedService,
    private _utilities: Utilities,
    private _storageManager: LocalStoreManager,
    private _appConfig: AppConfig,
    private _router: Router,
    private modals: ModalsService,
    private loader: LoaderService,
    private route: ActivatedRoute
  ) {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false;
    this.hidePortalObjectListOptionsColumn = this._sharedService.hidePortalObjectListOptionsColumn();
    this.currentUser = this._storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.itemsPerPage = this._sharedService.itemsPerPage;
    this.getMyPasswordList();

    if (localStorage.getItem('SelectedMyPasswordsColumns')) {
      this.cols = JSON.parse(localStorage.getItem('SelectedMyPasswordsColumns'));
    } else
      this.cols = this.columns;

    this.cols = this.cols.filter(x => x.field != 'UserName' && x.field != 'Password')

    if (this.currentUser && this.currentUser.Language) {
      this.language = this.currentUser.Language.toLowerCase();
    }

    this.prepareColumns();

    this.paramsSub = this.route.queryParams
      // tslint:disable-next-line: no-shadowed-variable
      .subscribe(params => {
        if (params["keyword"]) {
          this.config.filtering.filterString = decodeURIComponent(params["keyword"]);
        }
      })

    this.params = this.route.params
      // tslint:disable-next-line: no-shadowed-variable
      .subscribe(params => {
        this.passwordID = params['id'] ? params['id'] : 0;
      })
  }

  ngOnInit() {
    this.selectedColumns = this.cols.filter(col => col.selected === true);
  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  public getMyPasswordList(val?) {
    this.loader.show();
    this._myPasswordListService.getMyPasswordList(val).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {

        if (this.passwordID && response.hasOwnProperty('Passwords'))
          response.Passwords = response.Passwords.filter(p => p.PasswordLocalID == this.passwordID);

        this.myPasswordListModel = response;

        if (this.myPasswordListModel.hasOwnProperty('Passwords')) {
          this.objectList = this.myPasswordListModel.Passwords;
          this.selectedColumns = this.cols.filter(col => col.selected === true);
          this.paginatedObjectList = this.objectList.slice(0, this.itemsPerPage);
          this.filteredObjectList = this.objectList;
          this.length = parseInt(this.objectList.length);
          this.numPages = (this.length % this.itemsPerPage) == 0
            ? (this.length / this.itemsPerPage)
            : (Math.floor((this.length / this.itemsPerPage)) + 1);

          if (this.config.filtering.filterString)
            this.changeFilter(this.config);
        }

        if (val) {
          this.selectedColumns = [
            { field: 'Type', header: 'Type', name: 'Type', sort: 'asc', selected: true },
            { field: 'Description', header: 'Description', name: 'Description', sort: 'asc', selected: true },
            { field: 'URL', header: 'URL', name: 'URL', sort: 'asc', selected: true },
            { field: 'UserName', header: 'Username', name: 'UserName', sort: 'asc', selected: true },
            { field: 'Password', header: 'Password', name: 'Password', sort: 'asc', selected: true },
            { field: 'Note', header: 'Note', name: 'Note', sort: 'asc', selected: true },
          ]
        }

      }

    }, error => {
      this._toastr.error('Error while getting My Password List');
      throw error;
    });
  }

  public hideHelp() {
    this._sharedService.hideHelp().pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response.HideHelp) {
        this.hideDescription = true;
        localStorage.setItem('hideHelp', 'true');
        this._toastr.clear();
        this._toastr.success('To enable the help click your name on the top right corner and select "Unhide Help"', '', {
          positionClass: 'toast-top-left',
          timeOut: 5000
        });
      } else {
        this.hideDescription = false;
        localStorage.removeItem('hideHelp');
      }
    }, error => {
      this._toastr.error('Error while hiding help');
      throw error;
    });
  }

  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredObjectList = this._utilities.searchCombined(config, this.objectList);
      this.paginatedObjectList = this.filteredObjectList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredObjectList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      this._toastr.error('Error while changing filter.');
      throw err;
    }

    console.log(this.config);
  }

  public printList() {
    this._utilities.printList();
  }

  public exportTableToCSV() {
    this._utilities.exportTableToCSV('MyPasswordList.csv');
  }

  public closed() {
    this.selectedColumns.filter(x => {
      if (!x.selected) x.selected = true;
    });

    const columns = Object.assign([], this.selectedColumns);

    const onlyInA = this.columns.filter(this._utilities.comparer(this.selectedColumns));
    const onlyInB = this.selectedColumns.filter(this._utilities.comparer(this.columns));

    const result = onlyInA.concat(onlyInB);
    result.filter(x => {
      if (x.selected) x.selected = false;
      columns.push(x);
    });
    localStorage.setItem('SelectedMyPasswordsColumns', JSON.stringify(columns));
    this.saveSelectedColumns(columns);
  }

  private saveSelectedColumns(columns) {
    this._sharedService.setColumns('MyPasswords', columns).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && !response.Success) {
        this._toastr.error('Unable to save columns', 'Something went wrong');
      }
    }, (error) => {
      this._toastr.error('Error while saving columns');
      throw error;
    });
  }

  public visibility(field: string): boolean {
    const hasfield = this.selectedColumns.filter(
      col => col.field === field);
    if (hasfield.length > 0) {
      return true;
    }

    return false;
  }

  changeSort(event): any {
    if (this.dataTable.sortField) {
      if (this.dataTable.sortOrder === 1) {
        this.filteredObjectList = Object.assign([], this.filteredObjectList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return -1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return 1;
          } else
            return 0;
        }));
      } else if (this.dataTable.sortOrder === -1) {
        this.filteredObjectList = Object.assign([], this.filteredObjectList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return 1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return -1;
          } else
            return 0;
        }));
      }
    }

    this.paginatedObjectList = this.filteredObjectList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredObjectList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  public changePage(event) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedObjectList = this.filteredObjectList.slice(event.first, end);
  }

  public onPageLengthChange(event) {
    this.itemsPerPage = event.currentTarget.value;
    this.paginatedObjectList = this.filteredObjectList.slice(0, this.itemsPerPage);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.page = 1;
  }

  public confirmationEvent(id) {
    switch (this.confirmationType) {
      case 'DeletePassword': this.confirmDeletePassword(id);
        break;
    }
  }

  public closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  public deletePassword(record: PasswordItem) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete Password ' + record.Description + '?';
    this.confirmationMessageHeader = 'Delete Password';
    this.confirmationId = record.PasswordLocalID.toString();
    this.confirmationType = 'DeletePassword';
    this.objectID = record.PasswordLocalID;
  }

  private confirmDeletePassword(id) {
    this._myPasswordListService.deleteMyPassword(id).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response.Success === true) {
        this._toastr.success(response.Message);
        this.myPasswordListModel.Passwords = this.myPasswordListModel.Passwords.filter(item => item.PasswordLocalID !== Number(id));
        this.objectList = this.myPasswordListModel.Passwords;
        this.paginatedObjectList = this.objectList.slice(0, this.itemsPerPage);
        this.filteredObjectList = this.objectList;
        this.length = parseInt(this.objectList.length);
        this.numPages = (this.length % this.itemsPerPage) == 0
          ? (this.length / this.itemsPerPage)
          : (Math.floor((this.length / this.itemsPerPage)) + 1);
      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      }

      this.closeConfirmation();
    }, error => {
      this._toastr.error('Error while deleting password');
      throw error;
    });
  }

  public showPassword(record: PasswordItem) {
    let username = '';
    let password = '';
    let usernameKey = '';
    let passwordKey = '';
    this._myPasswordListService.getUsername(record.PasswordLocalID).pipe(
      takeUntil(this._ngUnsubscribe),
      concatMap((u) => {
        if (u.Success === true) {
          username = u.UserName;
          usernameKey = u.Key;
          return this._myPasswordListService.getPassword(record.PasswordLocalID);
        } else {
          throwError(u);
        }
      })
    ).subscribe(p => {
      if (p.Success === true) {
        password = p.Password;
        passwordKey = p.Key;
        this.ViewCredentialComponent.show(username, password, usernameKey, passwordKey);
      }
    }, error => {
      this._toastr.error('Error while getting Credentials');
      throw error;
    });


  }

  public addEditPassword(record?: PasswordItem) {
    if (record) {
      const copy = { ...record };
      this._myPasswordListService.getUsername(record.PasswordLocalID).pipe(
        takeUntil(this._ngUnsubscribe),
        concatMap((u) => {
          if (u.Success === true) {
            copy.UserName = u.UserName;
            return this._myPasswordListService.getPassword(record.PasswordLocalID);
          } else {
            throwError(u);
          }
        })
      ).subscribe(p => {
        if (p.Success === true) {
          copy.Password = p.Password;
          this.addEditPasswordComponent.show(this.myPasswordListModel.PasswordTypes, copy);
        }
      }, error => {
        this._toastr.error('Error while getting Credentials');
        throw error;
      });
    } else {
      this.addEditPasswordComponent.show(this.myPasswordListModel.PasswordTypes);
    }

  }

  public refreshList() {
    this.getMyPasswordList();
  }

  public onGetSpellUserNameEvent(event) {
    this._sharedService.spellPassword(0, event).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      this.ViewCredentialComponent.userSpelling = response;
      this.ViewCredentialComponent.spellUserName = !this.ViewCredentialComponent.spellUserName;
    }, error => {
      this._toastr.error('Error while getting spelling');
      throw error;
    });
  }

  public onGetSpellPasswordEvent(event) {
    this._sharedService.spellPassword(0, event).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      this.ViewCredentialComponent.passwordSpelling = response;
      this.ViewCredentialComponent.spellUserPassword = !this.ViewCredentialComponent.spellUserPassword;
    }, error => {
      this._toastr.error('Error while getting spelling');
      throw error;
    });
  }

  public import() {
    this._myPasswordListService.getImportSettings().pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      this.ImportPasswordsComponent.show(response);
    }, error => {
      this._toastr.error('Error while getting import settings');
      throw error;
    });
  }

  public export() {
    this._myPasswordListService.exportMyPassword()
        .subscribe((response: any) => {
          if (response && response.Status === false && response.Message) {
            this._toastr.error(response.Message);
          }
        },
          (err) => {
            this._toastr.error(err);
          });
  }

  public downloadSampleFile() {
    const url = '/portal3/ajax-import/import-Passwords.xls';
    window.open(url, '_blank');
  }

  public upload(file) {
    if (!file) {
      this._toastr.error('Please select a file to upload');
      return;
    }
    this.loader.show();
    const formData: FormData = new FormData();
    formData.append('FILE1', file, file.name);

    this._myPasswordListService.import(formData).pipe(
      takeUntil(this._ngUnsubscribe),
      concatMap((i) => {
        if (i.error) {
          this.loader.hide();
          this._toastr.error(i.error);
        } else if (i.Upload === 'Success') {
          this.ImportPasswordsComponent.step1 = false;
          this.ImportPasswordsComponent.step2 = true;
          return this._myPasswordListService.confirmImport();
        }
      })
    ).subscribe(response => {
      this.loader.hide();
      if (response.Error === '') {
        this.ImportPasswordsComponent.confirmImport = response;
      } else {
        this._toastr.error(response.Error);
      }
    }, error => {
      this.loader.hide();
      this._toastr.error('Error while uploading file');
      throw error;
    });
  }

  public onConfirm() {
    this.loader.show();
    this._myPasswordListService.confirmFinal().pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      this.loader.show();
      if (response.Success === false) {
        this._toastr.error(response.Message);
      } else if (response.Success === true) {
        this._toastr.success(response.Message);
        this.getMyPasswordList();
        this.ImportPasswordsComponent.close();
      } else {
        this._toastr.error('Error while importing');
      }
    }, error => {
      this.loader.hide();
      this._toastr.error('Error while importing');
      throw error;
    });
  }

  private prepareColumns() {
    this.columns.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });

    this.cols.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });
  }

  copyUserName(record) {

    this._myPasswordListService.getUsername(record.PasswordLocalID)
      .subscribe(response => {
        if (this._utilities.copyToClipboard(response.UserName))
          this._toastr.success('Username copied');
        else
          this._toastr.error('Error while copying username');
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  copyPassword(record) {
    this._myPasswordListService.getPassword(record.PasswordLocalID)
      .subscribe(response => {
        if (this._utilities.copyToClipboard(response.Password))
          this._toastr.success('Password copied');
        else
          this._toastr.error('Error while copying password');
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  /**
   * Gets the link properly formatted.
   * 
   * @param url is the url to parse
   * @returns the correct version of the url with prepended http or https
   */
  getLink(url: any) {
    try {
      if (url) {
        let urlStr = url.toString();
        if (urlStr.indexOf('http://') === 0 || urlStr.indexOf('https://') === 0) {
          return urlStr;
        } else {
          return 'http://' + urlStr;
        }
      }
    }
    catch (err) {
      console.error(err);
    }
  }

  showNotes(record) {
    this.modals.enqueue({
      title: "Notes",
      html: "<div style='text-align:left'>" + record.Notes.replace(/\r\n/g, "<br>").replace(/\n/g, "<br>") + "</div>",
      showCloseButton: true,
      showConfirmButton: false,
      width: 650
    }, DefaultPriorities.SHOW_NOTES).subscribe();
  }

  copy2faCode(record: any) {
    this.loader.show();
    this._myPasswordListService.getOTP(record.PasswordLocalID)
      .subscribe(response => {
        this.loader.hide();
        if (response) {
          if (response.Success) {
            try {
              var message = JSON.parse(response.Message);
              var timeLeft = 30 - (parseInt(message.Counter) - parseInt(message.ExpireIn));
              if (message.Error || message.ERROR)
                this._toastr.error(message.Error || message.ERROR);
              else {
                this._utilities.copyToClipboard(message.OTP);
                var copyCodeMessage = this.translate.instant('langCopy2faCodeSuccess') + ' ' + this.translate.instant('langExpireIn').toLowerCase() + ' : ' + '<span class="timeLeft">' + timeLeft + '</span> ' + this.translate.instant('langSeconds');
                this._toastr.success(copyCodeMessage, null, {
                  enableHtml: true
                });
              }
            }
            catch (e) {
              console.error(e);
              this._toastr.error(this.translate.instant('langCopy2faCodeError'));
            }
          }
          else {
            var message = response.Message;
            if (message.Error || message.ERROR) {
              this._toastr.error(message.Error || message.ERROR);
            }
            else if (typeof response.Message === 'string') {
              this._toastr.error(response.Message);
            }
            else {
              this._toastr.error(this.translate.instant('langCopy2faCodeError'));
            }
          }
        }
      },
        (err) => {
          this.loader.hide();
          console.error(err);
          this._toastr.error(this.translate.instant('langCopy2faCodeError'));
        }
      );
  }


  get2faRecoveryCodes(record: any) {
    this.loader.show();
    this._myPasswordListService.getMyPasswordTwoFARecoveryCodes(record.PasswordLocalID).subscribe(response => {
      if (response) {
        if (response.Success) {
          Swal.fire({
            icon: 'info',
            title: this.translate.instant('lang2faRecoveryCodes'),
            html: response.Message.replace(/(?:\r\n|\r|\n)/g, '<br>'),
            confirmButtonText: 'Ok',
            showCancelButton: false,
          });
          this.loader.hide();
        }
        else {
          this._toastr.error(response.Message);
          this.loader.hide();
        }
      }
    }, error => {
      console.log('Error: ', error);
      this.loader.hide();
    });
  }

  removeRememberMyPasswordPersonalKey() {
    this.loader.show();
    this._myPasswordListService.removeRememberMyPasswordPersonalKey().subscribe((response) => {
      this.loader.hide();
      if (response && response.Success) {
        this._toastr.success(this.translate.instant('langPersonalKeyRemoveSuccessfully'));
        this.myPasswordListModel.CanRemoveRememberPersonalKey = false;
      }
      else {
        this._toastr.error("Some error occurs while submit your request");
      }
    },
      error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }
}
