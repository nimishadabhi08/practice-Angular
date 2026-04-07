import { Component, Input, ViewChild, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { KEYS } from '../../services/keys';
import { SharedService } from '../shared.service';
import { ToastrService } from 'ngx-toastr';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { LoaderService } from '../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { DuoAuthComponent } from '../duo-auth/duo-auth.component';
import { ModalsService } from '../../core/services/modals/modals.service';
import Swal from 'sweetalert2';
import { DefaultPriorities } from '../../core/services/modals/default-priorities.enum';
import { DatePipe } from '@angular/common';
import { ExportCSVService } from '../export-csv.service';

@Component({
  selector: 'pwd-change-list',
  templateUrl: './pwd-change-list.template.html',
  styleUrls: ['../../portal/portal.style.scss'],
})

export class PWDChangeListModalComponent {
  router: Router;
  clientId: any;
  ItemID;
  loading: boolean = false;
  user: any;
  accessList: any;
  objectKeys = Object.keys;

  @ViewChild('accessListModal', { static: true }) public accessListModal: ModalDirective;
  @ViewChild('duoAuthModal', { static: true }) duoAuthModal: DuoAuthComponent;

  TwoFAcallBackType: string = "";

  constructor(
    router: Router,
    protected sharedService: SharedService,
    private storageManager: LocalStoreManager,
    private toastr: ToastrService,
    private loader: LoaderService,
    private translate: TranslateService,
    private datePipe: DatePipe,
    private exportCSV: ExportCSVService,
    private _modals: ModalsService
  ) {
    this.user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  show(obj) {
    this.loader.show();
    this.sharedService.pwdChangeList(obj.type, obj.itemID, obj.clientID)
      .subscribe(response => {
        if (response) {
          if (response.hasOwnProperty("2FARequired")) {
            if (response.Error) {
              this.toastr.error(response.Error);
              this.loader.hide();
            }
            else {
              if (response["2FAType"] == "DOTP") {
                this.TwoFAcallBackType = "displayChangePasswordList";
                this.duoAuthModal.show(obj.itemID, obj.type, null, response["2FAType"]);
              }
              else {
                // Prompt for 2FA
                this.prompt2FA(obj.type, obj.itemID, obj.clientID, response["2FAType"]).then(
                  (responseChangeList) => {
                    if (responseChangeList) {
                      this.accessList = responseChangeList;
                      this.loader.hide();

                      this.accessListModal.show();
                    }
                    else {
                      this.toastr.error(this.translate.instant('langAccessingError') + ` ${obj.type} ` + this.translate.instant('langAccessList'));
                      this.loader.hide();
                    }
                  }, (err) => {
                    if (err)
                      this.toastr.error(err);
                    this.loader.hide();
                  });
              }
            }
          }
          else {
            if (response) {
              this.accessList = response;
            }
            this.loader.hide();

            this.accessListModal.show();
          }
        }

      }, error => {
        console.log(error);
        this.loader.hide();
        this.toastr.error(this.translate.instant('langAccessingError') + ` ${obj.type} ` + this.translate.instant('langAccessList'));
        this.close();
      });
    
  }

  close() {
    this.accessListModal.hide();
  }

  public prompt2FA(type, itemId, clientId = null, twoFAType = "") {
    var self = this;
    var promise = new Promise((resolve, reject) => {
      this._modals.enqueue({
        title: this.translate.instant('langEnter2FA'),
        input: 'text',
        inputAttributes: {
          autocapitalize: 'off'
        },
        showCancelButton: false,
        confirmButtonText: 'Submit',
        showLoaderOnConfirm: true,
        preConfirm: (reason) => {
          return new Promise(function (resolve, reject) {
            if (reason) {
              self.sharedService.pwdChangeList(type, itemId, clientId, twoFAType, reason)
                .subscribe(response => {
                  if (response) {
                    if (response.hasOwnProperty("2FARequired")) {
                      reject(response.Error || "Invalid OTP / 2FA");
                    }
                    else {
                      resolve(response)
                    }
                  }
                  else {
                    reject('Some error occurs while submit reason!');
                  }
                }, error => {
                  reject(error);
                });
            }
            else
              reject("Please input OTP / 2FA");
          }).catch(error => {
            Swal.showValidationMessage(error)
          });
        },
        allowOutsideClick: () => !Swal.isLoading()
      }, DefaultPriorities.TWOFA_INPUT_PROMPT).subscribe(({ result }) => {
        if (result.isConfirmed) {
          resolve(result.value);
        }
        else
          reject("");
      });
    })

    return promise;

  }

  async duoAuthCompleted(response) {
    if (this.TwoFAcallBackType == "displayChangePasswordList") {
      if (response) {
        this.accessList = response;
        this.loader.hide();

        this.accessListModal.show();
      }
      else {
        this.toastr.error(this.translate.instant('langAccessingError') + " " + this.translate.instant('langAccessList'));
      }
    }
  }

  exportToCsv(csv: any[], fileName: string): void {
    let csvData = [];
    csv.forEach((data, index) => {
      if (index > 0) {
        csvData.push({
          [this.translate.instant("langChangeDate")]:  `${this.datePipe.transform(data.ChangeDate, 'MM/dd/yyyy')} ${this.datePipe.transform(data.ChangeDate, 'hh:mm:ss a')}`,
          [this.translate.instant("langChangedBy")]:   data.ChangedBy,
          [this.translate.instant("langOldUsername")]: data.OldUsername,
          [this.translate.instant("langNewUsername")]: data.NewUsername,
          [this.translate.instant("langOldPassword")]: data.OldPassword,
          [this.translate.instant("langNewPassword")]: data.NewPassword
        });
      }
    });
    this.exportCSV.downloadCsv(csvData, `${fileName}.csv`);
  }

}
