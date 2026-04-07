import { Component, Input, ViewChild, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { KEYS } from '../../services/keys';
import { SharedService } from '../shared.service';
import { ToastrService } from 'ngx-toastr';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { LoaderService } from '../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { DatePipe } from '@angular/common';
import { ExportCSVService } from '../export-csv.service';

@Component({
  selector: "pwd-access-list",
  templateUrl: "./pwd-access-list.template.html",
  styleUrls: ["../../portal/portal.style.scss"],
})
export class PWDAccessListModalComponent {
  router: Router;
  clientId: any;
  ItemID;
  loading: boolean = false;
  user: any;
  accessList: any;
  objectKeys = Object.keys;

  @ViewChild("accessListModal", { static: true })
  public accessListModal: ModalDirective;

  constructor(
    router: Router,
    protected sharedService: SharedService,
    private storageManager: LocalStoreManager,
    private toastr: ToastrService,
    private loader: LoaderService,
    private translate: TranslateService,
    private datePipe: DatePipe,
    private exportCSV: ExportCSVService
  ) {
    this.user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  show(obj) {
    this.loader.show();
    this.sharedService
      .pwdAccessList(obj.type, obj.itemID, obj.clientID)
      .subscribe(
        (response) => {
          if (response) {
            this.accessList = response;
          }
          this.loader.hide();
        },
        (error) => {
          console.log(error);
          this.loader.hide();
          this.toastr.error(
            this.translate.instant("langAccessingError") +
              ` ${obj.type} ` +
              this.translate.instant("langAccessList")
          );
          this.close();
        }
      );
    this.accessListModal.show();
  }

  close() {
    this.accessListModal.hide();
  }

  exportToCsv(csv: any[], fileName: string): void {
    let csvData = [];
    csv.forEach((data, index) => {
      if (index > 0) {
        csvData.push({
          [this.translate.instant("langAccessDate")]: this.datePipe.transform(data.AccessDate, 'MM/dd/yyyy'),
          [this.translate.instant("langAccessTime")]: this.datePipe.transform(data.AccessTime, 'hh:mm:ss a'),
          [this.translate.instant("langAccessedBy")]: data.AccessedBy,
          [this.translate.instant("langAccessedFromIP")]: data.AccessedFrom,
          [this.translate.instant("langReason")]: data.Reason,
        });
      }
    });
    this.exportCSV.downloadCsv(csvData, `${fileName}.csv`);
  }
}
