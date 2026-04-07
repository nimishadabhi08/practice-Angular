import { Component, Input, ViewChild, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { KEYS } from '../../services/keys';
import { SharedService } from '../shared.service';
import { ToastrService } from 'ngx-toastr';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { LoaderService } from '../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { ExportCSVService } from '../export-csv.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'access-list',
  templateUrl: './access-list.template.html',
  styleUrls: ['../../portal/portal.style.scss'],
})

export class AccessListModalComponent {
  router: Router;
  clientId: any;
  ItemID;
  loading: boolean = false;
  user: any;
  accessList: any;

  @ViewChild('accessListModal', { static: true }) public accessListModal: ModalDirective;

  constructor(
    router: Router, 
    protected sharedService: SharedService, 
    private storageManager: LocalStoreManager, 
    private toastr: ToastrService,
    private loader: LoaderService,
    private exportCSV: ExportCSVService,
    private datePipe: DatePipe,
    private translate: TranslateService
  ) {
    this.user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  show(obj) {
    this.loader.show();
    this.sharedService.accessList(obj.type, obj.itemID, obj.clientID)
      .subscribe(response => {
        if (response) {
          this.accessList = response;          
        }
        this.loader.hide();
      }, error => {
        console.log(error);
        this.loader.hide();
        this.toastr.error(this.translate.instant('langAccessingError')+` ${obj.type} `+this.translate.instant('langAccessList'));
        this.close();
      });
    this.accessListModal.show();
  }

  close() {
    this.accessListModal.hide();
  }

  exportToCsv(csv: any[], fileName: string): void {
    let csvData = [];
    csv.forEach(data => {
      csvData.push({
        [this.translate.instant('langDate')]: this.datePipe.transform(data.AccessDateTime, 'MM/dd/yyyy'),
        [this.translate.instant('langTime')]: this.datePipe.transform(data.AccessDateTime, 'hh:mm:ss a'),
        [this.translate.instant('langIP')]: data.IP,
        [this.translate.instant('langName')]: `${data.Name} - ${data.Title}`
      })
    });
    this.exportCSV.downloadCsv(csvData, `${fileName}.csv`);
  }

}
