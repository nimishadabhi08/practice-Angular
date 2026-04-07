import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { LoaderService } from '../../components/loader/loader.service';
import { DateFormatService } from '../../services/date-format.service';
import { KEYS } from '../../services/keys';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { AddInteractionService } from '../modals/add-interaction/add-interaction.service';
import { InteractionSaveModel } from '../models/interaction-save.model';
import { SharedService } from '../shared.service';

@Component({
  selector: 'app-review-interaction',
  templateUrl: './review-interaction.component.html',
  styleUrls: ['./review-interaction.component.scss']
})
export class ReviewInteractionModal implements OnInit {
  @ViewChild('reviewInteractionModal', { static: true }) public reviewInteractionModal: ModalDirective;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  dateFormatForMoment: string;
  dateFormatForNg2Datetime: string;
  users = [];
  current_user: any;
  note: string = '';
  loading: boolean = false;
  followUpBy: any;
  followUpDate: any;
  itemType: any;
  itemId: any;

  constructor(private loader: LoaderService, private sharedService: SharedService, private router: Router,
    private toastr: ToastrService,
    private _dateFormatService: DateFormatService,
    private storageManager: LocalStoreManager,
    private translate: TranslateService, private datePipe: DatePipe,
    private interactionService: AddInteractionService,
  ) { }

  ngOnInit() {
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  show(Id: any, clientId: any, type: any, ItemTypeId?: any, followUpBy?: any, followUpDate?: any): void {
    this.reviewInteractionModal.show();
    this.getDateTimeFormat();
    this.itemType = type;
    this.itemId = Id;
    this.note = '';
    this.followUpBy = followUpBy;
    this.followUpDate = followUpDate ? new Date(followUpDate) : undefined;
    this.getUserList();
    }

  close() {
    this.reviewInteractionModal.hide();
  }
 
  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
      });
  }

  getUserList() {
    this.sharedService.getLists('UserList')
      .subscribe(response => {
        if (response && response.length > 0) {
          this.users = [{ label: "Select User", value: "0" }];
          response.filter(x => {
            this.users.push({ label: x.fullname, value: +x.userid });
          });
        }
      }, error => {
        console.log('error: ', error);
      });
  }

  saveReviewInteraction() {
    this.loader.show();
    const interaction: InteractionSaveModel = {
      ItemType: this.itemType,
      ItemID: this.itemId,
      FollowupByID: this.followUpBy ? this.followUpBy : '0',
      FollowupByDate: this.followUpDate ? this.datePipe.transform(this.followUpDate, 'dd-MM-yyyy') : undefined,
      WHNote: this.note,
    };

    this.interactionService.saveInteraction(interaction).subscribe(res => {
      if (res && res.Save === 'Success') {
        this.toastr.success(this.translate.instant('langInteractionAddedSuccessfully'));
        this._emitter.emit();
        this.reviewInteractionModal.hide();
      }
      else {
        this.toastr.error(this.translate.instant('langInteractionAddedError'));
      }
      this.loader.hide();
    }, (err) => {
      this.toastr.error(this.translate.instant('langInteractionAddedError'))
       this.loader.hide();
    });
  }
}
