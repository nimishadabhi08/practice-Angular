import { Component, EventEmitter, Input, Output, ViewChild, ɵConsole } from '@angular/core';
import { Router } from '@angular/router';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { DashboardService } from '../dashboard.service';
import { Utilities } from './../../services/utilities';
import { CompanyDashboardService } from '../../portal/company-dashboard/company-dashboard.service';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import { LoaderService } from '../../components/loader/loader.service';
import { SharedService } from '../../shared/shared.service';

@Component({
  selector: 'history-model',
  templateUrl: './history-model.template.html',
  styleUrls: ['../dashboard.style.scss'],
})

export class HistoryModelComponent {
  loading: boolean = false;
  history: any;
  crDate = new Date();
  CurrentDate: any;
  title: any;
  isHistory: boolean = true;
  isExpirations: boolean = false;
  historyDropdown: any[] = [];
  expirationDropdown: any[] = [];
  changeHistoryUser: any[] = [];
  changeHistoryDate: any[] = [];
  historyDate: any;
  historyUser: any;
  queryParams: any = null;
  selectedHistoryOption: any;
  currentClientId: string;
  user: any;

  @ViewChild('historyModel', { static: true }) HistoryModelComponent: ModalDirective;
  @Output() loadHistory: EventEmitter<any> = new EventEmitter<any>();
  constructor(private router: Router,
    private storageManager: LocalStoreManager,
    protected utilities: Utilities,
    private dashboardService: DashboardService,
    private companyDashboardService: CompanyDashboardService,
    private loader: LoaderService,
    private sharedService: SharedService
  ) {
    this.historyUser = null;
    this.historyDate = null;
  }

  show(history, title, userList) {
    this.user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.currentClientId = GlobalConstants.clientId;
    this.historyDate = null;
    this.title = title;
    if (title !== 'History')
      this.isHistory = false;
    if (title == 'Expirations')
      this.isExpirations = true;

    this.historyDropdown = this.utilities.dateDropdown('history');
    if (this.isExpirations) {
      this.expirationDropdown = this.utilities.dateDropdown('expiration');
      var days = (this.user && this.user.ExpiationWidgetExpiryPeriod)?this.user.ExpiationWidgetExpiryPeriod:30;
      this.historyDate = +days;
    }

    this.selectedHistoryOption = this.historyDropdown.find(_ => _.label === 'Changes since last login');
    this.changeHistoryDate = this.utilities.dateDropdown('followups');
    this.history = history;
    if (userList) {
      userList.ChangeHistoryUser.find(item => item.UserFullName === 'All Follow ups').UserFullName = 'All In Review';
      userList.ChangeHistoryUser.forEach(x => this.changeHistoryUser.push({ label: x.UserFullName, value: x.UserID }));
    }

    this.historyUser = this.user.UserID.toString();

    
    this.sharedService.getSetting('history').subscribe(response => {
      if (response && response.length > 0 && response[0].JSONData) {
        this.changeHistoryDate = response[0].JSONData;
        this.getHistory(this.changeHistoryDate, 'history');
      }
      else if (response && response.length > 0 && response[0].JSONData == null)
        this.getHistory('', 'history');
    }, error => {
      throw error;
    });

    this.HistoryModelComponent.show();
  }
  close() {
    this.sharedService.getSetting('history').subscribe(response => {
      this.HistoryModelComponent.hide();
      if (response && response.length > 0 && response[0].JSONData)
        this.loadHistory.emit(response[0].JSONData);
      else if (response && response.length > 0 && response[0].JSONData == null)
        this.loadHistory.emit('');
    }, error => {
      throw error;
    });
    
  }

  onChange(event, type) {
    const data = {
      Data: {
        Value: event.value,
      }
    };
    this.sharedService.updateSetting('history', data).subscribe(response => {
    }, error => {
      throw error;
    });

    this.getHistory(event.value, type);
  }

  getHistory(date, type) {
    this.loader.show();
    this.history = [];
    if (type === 'history')
      this.companyDashboardService.getHistory(date, this.currentClientId)
        .subscribe(response => {
          this.history = response;
          this.history.forEach((item) => {
            if (item) {
              item.link = this.getLink(item)
            }
          });
          this.loader.hide();
        });
    else if (type === 'followups') {
      this.dashboardService.getFollowUp(this.historyDate, this.historyUser, this.currentClientId)
        .subscribe(response => {
          this.history = response.Items;
          this.loader.hide();
        });

    }
    else if (type === 'expiration') {
      if (this.user && this.user.ExpiationWidgetExpiryPeriod) {
        this.user.ExpiationWidgetExpiryPeriod = this.historyDate;
        localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(this.user));
      }
      this.sharedService.getNavigationMenu(this.historyDate)
        .subscribe(menu => {
          let response = menu && menu?.find(res => res?.SQLData?.Expirations)?.SQLData?.Expirations || [];
          this.history = response;
          this.loading = false;
          this.loader.hide();
        });
    }
  }

  redirect(history, type) {
    const Url = this.utilities.getUrl(history);
    if (type === 'history')
      this.router.navigate([Url.link], { queryParams: { History: 1, ClassID: history.ClassID, ClientID: 0 } });  // History
    if (type === 'expiration')
      this.router.navigate([Url.link], { queryParams: { ExpireDays: this.historyDate, Expire: 1 } });  // expiration
    else if (type === 'followups') {

      this.queryParams = {};

      this.queryParams.FollowUp = 1;

      if (this.historyDate)
        this.queryParams.Date = this.historyDate;
      if (this.historyUser)
        this.queryParams.UserID = this.historyUser

      this.router.navigate([Url.link], { queryParams: this.queryParams });  //FollowUps
    }

  }

  getLink(history) {
    if (history.link) {
      if (history.link.includes('AccountList'))
        return 'app/accounts'
      else if (history.link.includes('AgreementList'))
        return 'app/agreements'
      else if (history.link.includes('ContactList'))
        return 'app/contacts'
      else if (history.link.includes('ConfigObjectList'))
        return 'app/configurations'
      else if (history.link.includes('DeviceList'))
        return 'app/devices'
      else if (history.link.includes('DocumentList'))
        return 'app/documents'
      else if (history.link.includes('KBList'))
        return 'app/kbs'
      else if (history.link.includes('FormList'))
        return 'app/forms'
      else if (history.link.includes('SiteList'))
        return 'app/sites'
      else if (history.link.includes('FacilityList'))
        return 'app/facilities'
      else if (history.link.includes('CabinetList'))
        return 'app/cabinets'
      else if (history.link.includes('IPNetworkList'))
        return 'app/ipnetworks'
    }
    return history.link;

  }
}

