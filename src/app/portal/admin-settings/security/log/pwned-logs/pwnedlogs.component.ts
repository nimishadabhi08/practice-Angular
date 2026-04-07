import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { UntypedFormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';

import { LogsService } from '../service/logs.service';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { takeUntil, finalize } from 'rxjs/operators';

import { Helpers } from '../../../../../core/helpers/customHelpers';
import { ModalsService } from '../../../../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../../../../core/services/modals/default-priorities.enum';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { AppConfig } from '../../../../../app.config';
import { LocalStoreManager } from '../../../../../services/local-store-manager.service';
import { KEYS } from '../../../../../services/keys';
import { SharedService } from '../../../../../shared/shared.service';

declare let moment: any;

@Component({
  selector: 'app-pwned-logs',
  templateUrl: './pwnedlogs.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class PwnedLogsComponent implements OnInit {
  pwnedLogs: any;
  
  constructor(
    private service: LogsService,
    private toastr: ToastrService,
    private router: Router,
    private fb: UntypedFormBuilder,
    private cdr: ChangeDetectorRef,
    private modals: ModalsService,
    private loader: LoaderService,
    private translate: TranslateService,
    private appConfig: AppConfig,
    private storageManager: LocalStoreManager,
    private sharedService : SharedService
  ) {
    
  }

  ngOnInit() {
    this.getPwnedLogs()
  }

  public async getPwnedLogs() {
    try {
      this.loader.show();

      const response = await this.service.getPwnedLogs().toPromise();

      this.sharedService.setAdminSettingsTitle(response, "");

      response.Tabs[0].PasswordList.map((col) => {
        col.detailURL = this.getDetailURL(col);
      });

      this.pwnedLogs = response;

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingAteraError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  private getDetailURL(record): string {
    let url = '/app/';

    switch (record.itemType) {
      case 'Account': url = url + 'accounts/' + record.itemClientID + '/' + record.itemID; break;
      case 'Agreement': url = url + 'agreements/' + record.itemClientID + '/' + record.itemID; break;
      case 'Contact': url = url + 'contacts/' + record.itemClientID + '/' + record.itemID; break;
      case 'ConfigObject': url = url + 'configurations/' + record.itemClientID + '/' + record.itemID; break;
      case 'Device': url = url + 'devices/' + record.itemClientID + '/' + record.itemID; break;
      case 'Document': url = url + 'documents/' + record.itemClientID + '/' + record.itemID; break;
      case 'KBs': url = url + 'kbs/' + record.itemClientID + '/' + record.itemID; break;
      case 'KB': url = url + 'kbs/' + record.itemClientID + '/' + record.itemID; break;
      case 'Site': url = url + 'sites/' + record.itemClientID + '/' + record.itemID; break;
      case 'Form': url = url + 'forms/' + record.itemClientID + '/' + record.itemID; break;
      case 'List': url = url + 'lists/' + record.itemClientID + '/' + record.itemID; break;
      case 'Cabinet': url = url + 'cabinets/' + record.itemClientID + '/' + record.itemID; break;
    }

    return url;
  }

  public stopPropagation(event) {
    event.stopPropagation();
  }
}
