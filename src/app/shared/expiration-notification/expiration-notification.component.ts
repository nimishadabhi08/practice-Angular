import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ExpiringFrequency } from '../../portal/admin-settings/site-settings/smtp-notifications/models/response/smtp-notifications.model';
import { SharedService } from '../shared.service';

@Component({
  selector: 'app-expiration-notification',
  templateUrl: './expiration-notification.component.html',
  styleUrls: ['./expiration-notification.component.scss']
})
export class ExpirationNotificationComponent implements OnInit {
  @ViewChild('expirationModal', { static: true }) public expirationModal: ModalDirective;
  @Output() updateExpirationValue: EventEmitter<any> = new EventEmitter<any>();
  selectedUIExpiration: any;
  @Input() expirationOptions: any = [];
  Change: boolean = false;
  loading: boolean = false;
  constructor(private cdref: ChangeDetectorRef,
    private sharedService: SharedService, private translate: TranslateService) { }

  ngOnInit() {
    this.selectedUIExpiration = null;
    //this.getSmtpNotifications();
    //setTimeout(() => {
    //  var index = this.expirationOptions.findIndex((obj) => obj.label === 'Expiring Tomorrow');
    //  if (index >= 0)
    //  this.expirationOptions[index].label = 'Expiring in 1 day';
    //}, 3000);
  }


  show(expirationValue) {
    if (expirationValue) {
      this.selectedUIExpiration = { label: expirationValue.label, value: expirationValue.value };
    } else {
      this.selectedUIExpiration = { label: '0', value: '0' };
    }
    this.expirationModal.show();
    this.cdref.detectChanges();
  }
  onExpirationChange(event) {
    var exipireNotifObj = this.expirationOptions.find((obj) => obj.value === event.value);

    if (exipireNotifObj)
      this.selectedUIExpiration = { label: exipireNotifObj.label, value: exipireNotifObj.value };

  }
  close() {
    this.selectedUIExpiration = null;
    this.updateExpirationValue.emit(null);
    this.expirationModal.hide();
  }
  Submit() {
    var updatedExpirationValue;
    if (this.selectedUIExpiration.value != null) {
      if (this.selectedUIExpiration.label.includes('Use Default in Admin Settings')) {
        var selectedUIExpirationLabel = this.selectedUIExpiration.label;
        this.selectedUIExpiration.label = selectedUIExpirationLabel.replace("Use Default in Admin Settings","");
      } 
      updatedExpirationValue = {
        label: this.selectedUIExpiration.label,
        value: this.selectedUIExpiration.value
      }
      this.updateExpirationValue.emit(updatedExpirationValue);
      this.expirationModal.hide();
    } else {
      this.updateExpirationValue.emit({ label: '', value: null });
      this.expirationModal.hide();
    }
  }
  
}
