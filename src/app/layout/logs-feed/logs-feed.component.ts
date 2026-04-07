import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { forEach } from 'lodash';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { AppConfig } from '../../app.config';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { DateFormatService } from '../../services/date-format.service';
import { Utilities } from '../../services/utilities';
import { ObjectType } from '../../shared/models/enums/object-type.enum';
import { SharedService } from '../../shared/shared.service';
declare let moment: any;

@Component({
  selector: 'app-logs-feed',
  templateUrl: './logs-feed.component.html',
  styleUrls: ['./logs-feed.component.scss']
})
export class LogsFeedComponent implements OnInit {
  @ViewChild('logFeedModal') logFeedModal: ModalDirective;
  @Input() Feeds: any;
  @Input() logsFeed: any;
  @Input() dateFormatForMoment: string;
  @Output() logFeedCloseEvent = new EventEmitter<any>();
  @Input() filterFeeds: any;
  @Input() zoom: any;
  @Input() isLogFeed: boolean = false;
  showDialog: boolean = false;
  unquieTypes: any[];
  tabResult: any[];
  constructor(private _sharedService: SharedService, private _toastr: ToastrService, private _dateFormatService: DateFormatService,
    public datepipe: DatePipe, private config: AppConfig) { }
  isOpen = true;
  moment = moment;
  searchResult: any;
  selectedType: any;
  localLogsFeedID: any;
  tabResultUnviewed: any[];
  tabResultViewed: any[];
  tabResultUnviewedFilter: any[];
  tabResultViewedFilter: any[];
  userList: any[];
  userSelected: any;
  dateFormatForMoments: string;
  dateFormatForNg2Datetime: string;
  selectedDate: any;
  ngOnInit() {
    this.unquieTypes = [];
    this.selectedType = undefined;
  }
  show(feeds) {
    this.getDateTimeFormat();
    this.unquieTypes = [];
    this.showDialog = true;
    if (feeds && feeds.length > 0) {
      this.tabResult = feeds;
      this.getViewedUnviewArray();
      this.userList = [{ label: 'All users', value: 'Select All' }];
      this.tabResult.forEach(item => {
        if (!this.userList) {
          this.userList.push({label: item.UserName,value: item.UserName});
        }
        else {
          var isUsernameThere = this.userList.find((obj) => obj.value == item.UserName);
          if (!isUsernameThere)
            this.userList.push({ label: item.UserName, value: item.UserName });
        }
      });

      feeds.forEach(item => {
        item['tooltip'] = item.UserName + ' - ' + this.moment(item?.SubmitDate).format(this.dateFormatForMoment) + '  ' + this.datepipe.transform(item?.SubmitTime, 'HH:mm:ss');
        if (localStorage.getItem('LogsFeedID')) {
          var logFeedValue = localStorage.getItem('LogsFeedID');
          this.localLogsFeedID = logFeedValue;
          if (item.LogsFeedID > logFeedValue)
            localStorage.setItem('LogsFeedID', item.LogsFeedID);
        }
        else {
          localStorage.setItem('LogsFeedID', item.LogsFeedID);
        }
        //var letters = '0123456789ABCDEF';
        //item.color = '#';
        //for (var i = 0; i < 6; i++) {
        // item.color += letters[Math.floor(Math.random() * 16)];
        //}
        if (this.unquieTypes.length <= 0) {
          this.unquieTypes.push({
            Type: item.LogType,
            Icon: this.getIcon(item.LogType)
          });
        } else {
          var find = this.unquieTypes.find((items) => items.Type == item.LogType);
          if (!find) {
            this.unquieTypes.push({
              Type: item.LogType,
              Icon: this.getIcon(item.LogType)
            });
          }
        }
      });
    }
    
    if (GlobalConstants.logFeedData) {
      this.selectedType = GlobalConstants.logFeedData[0].JSONData.tabType ? GlobalConstants.logFeedData[0].JSONData.tabType : '';
      this.searchResult = GlobalConstants.logFeedData[0].JSONData.searchResult ? GlobalConstants.logFeedData[0].JSONData.searchResult : null;
      this.userSelected = GlobalConstants.logFeedData[0].JSONData.userSelected ? GlobalConstants.logFeedData[0].JSONData.userSelected : null;
      this.selectedDate = GlobalConstants.logFeedData[0].JSONData.selectedDate ? GlobalConstants.logFeedData[0].JSONData.selectedDate : null;
      this.tab(this.selectedType, false);
    } else {
      this._sharedService.getSetting('logFeed').subscribe(resSetting => {
        if (resSetting && resSetting.length > 0) {
          GlobalConstants.logFeedData = resSetting;
          this.selectedType = resSetting[0].JSONData.tabType ? resSetting[0].JSONData.tabType : '';
          this.searchResult = resSetting[0].JSONData.searchResult ? resSetting[0].JSONData.searchResult : null;
          this.userSelected = resSetting[0].JSONData.userSelected ? resSetting[0].JSONData.userSelected : null;
          this.selectedDate = resSetting[0].JSONData.selectedDate ? resSetting[0].JSONData.selectedDate : null;
          this.tab(this.selectedType, false);
        }
      }, error => {
        this._toastr.error('Error while getting Object Types');
        throw error;
      });
    }
  }
  closeLogFeed() {
    this.logFeedCloseEvent.emit();
    this.showDialog = false;
  }
  search() {
    this.tab(this.selectedType);
  }
  setValue(event) {
    this.searchResult = event.target.value;
    if (event.target.value == null || event.target.value == '') {
      this.search();
    }
  }
  getIcon(itemType) {
    if (itemType == "view" || itemType == "View")
      return "fa fa-eye";
    if (itemType == "edit" || itemType == "Edit")
      return "fa fa-edit";
    if (itemType == "add" || itemType == "Add")
      return "fas fa-plus";
    if (itemType == "interaction" || itemType == "Interaction")
      return "fas fa-handshake-o";
    if (itemType == "pwdaccess" || itemType == "Pwdaccess" || itemType =="PWDAccess")
      return "fas fa-ban";
    if (itemType == "pwdchange" || itemType == "Pwdchange" || itemType == "PWDChange")
      return "fa-solid fa-key";
    if (itemType == "pwdlist" || itemType == "Pwdlist" || itemType == "PWDList")
      return "fa fa-list";
    if (itemType == "inout" || itemType == "Inout" || itemType =="InOut")
      return "fa fa-toggle-on";
    if (itemType == "delete" || itemType == "Delete")
      return "fa-solid fa-trash";
  }
  tab(itemType, isUpdateSetting = true) {
    this.selectedType = itemType;
    if (itemType != '' &&  !this.searchResult) {
      this.tabResult = this.Feeds.filter(x => x.LogType == itemType.Type);
      if (this.tabResultViewed && this.tabResultViewed.length > 0) {
        this.tabResultViewedFilter = this.tabResultViewed.filter(x => x.LogType == itemType.Type);
      }
      if (this.tabResultUnviewed && this.tabResultUnviewed.length > 0) {
        this.tabResultUnviewedFilter = this.tabResultUnviewed.filter(x => x.LogType == itemType.Type);
      }
    }
    else if (itemType != '' && this.searchResult) {
      this.tabResult = this.Feeds.filter(x => x.LogType == itemType.Type);
      if (this.tabResultViewed && this.tabResultViewed.length > 0) {
        this.tabResultViewedFilter = this.tabResultViewed.filter((obj) => obj.LogType == itemType.Type && (obj.ObjectType.includes(this.searchResult) || obj.ClientName.includes(this.searchResult) || obj.ObjectName.includes(this.searchResult) || obj.UserName.includes(this.searchResult)));
      }
      if (this.tabResultUnviewed && this.tabResultUnviewed.length > 0) {
        this.tabResultUnviewedFilter = this.tabResultUnviewed.filter((obj) => obj.LogType == itemType.Type && (obj.ObjectType.includes(this.searchResult) || obj.ClientName.includes(this.searchResult) || obj.ObjectName.includes(this.searchResult) || obj.UserName.includes(this.searchResult)));
      }
    }
    else if (itemType == '' && this.searchResult) {
      if (this.tabResultViewed && this.tabResultViewed.length > 0) {
        this.tabResultViewedFilter = this.tabResultViewed.filter((obj) => obj.ObjectType.includes(this.searchResult) || obj.ClientName.includes(this.searchResult) || obj.ObjectName.includes(this.searchResult) || obj.UserName.includes(this.searchResult));
      }
      if (this.tabResultUnviewed && this.tabResultUnviewed.length > 0) {
        this.tabResultUnviewedFilter = this.tabResultUnviewed.filter((obj) => obj.ObjectType.includes(this.searchResult) || obj.ClientName.includes(this.searchResult) || obj.ObjectName.includes(this.searchResult) || obj.UserName.includes(this.searchResult));
      }
    }
    else if (itemType == '' && !this.searchResult) {
      if (this.tabResultViewed && this.tabResultViewed.length > 0) {
        this.tabResultViewedFilter = this.tabResultViewed;
      }
      if (this.tabResultUnviewed && this.tabResultUnviewed.length > 0) {
        this.tabResultUnviewedFilter = this.tabResultUnviewed;
      }
    }


    if (this.userSelected && this.tabResultViewedFilter.length > 0) {
      if (this.userSelected == 'Select All')
        this.tabResultViewedFilter = this.tabResultViewedFilter;
      else
        this.tabResultViewedFilter = this.tabResultViewedFilter.filter((obj) => obj.UserName == this.userSelected);
    }
    if (this.userSelected && this.tabResultUnviewedFilter.length > 0) {
      if (this.userSelected == 'Select All')
        this.tabResultUnviewedFilter = this.tabResultUnviewedFilter;
      else
        this.tabResultUnviewedFilter = this.tabResultUnviewedFilter.filter((obj) => obj.UserName == this.userSelected);
    }

    if (this.selectedDate && this.tabResultViewedFilter.length > 0) {
      var date = this.datepipe.transform(this.selectedDate, 'yyyy-MM-dd');
      this.tabResultViewedFilter = this.tabResultViewedFilter.filter((obj) => obj.SubmitDate.includes(date));
    }
    if (this.selectedDate && this.tabResultUnviewedFilter.length > 0) {
      var date = this.datepipe.transform(this.selectedDate, 'yyyy-MM-dd');
      this.tabResultUnviewedFilter = this.tabResultUnviewedFilter.filter((obj) => obj.SubmitDate.includes(date));
    }
    if (isUpdateSetting) {
      this.updateSetting();
    }
  }

  getUsernameinitiative(username) {
    var initiative = '';
    var splitArray = username.split(' ');
    splitArray.forEach((item) => {
      if (item) {
        initiative += item.charAt(0).toUpperCase();
      }
    });
    return initiative;
  }

  updateSetting() {
    var option = {
      tabType: this.selectedType,
      searchResult: this.searchResult,
      userSelected: this.userSelected,
      selectedDate: this.selectedDate
    };
    const data = {
      Data: {
        Value: JSON.stringify(option)
      }
    };
    if (GlobalConstants.logFeedData) {
      GlobalConstants.logFeedData[0].JSONData = option;
    }
      this._sharedService.updateSetting('logFeed', data).subscribe(response => {
      }, error => {
        this._toastr.error('Error while update your request');
        throw error;
      });
  }

  
  getTypeTooltip(type) {
    return "Filter by " + type;
  }

  getViewedUnviewArray() {
    this.tabResultViewed = [];
    this.tabResultUnviewed = [];

    if (localStorage.getItem('LogsFeedID')) {
      this.tabResult.forEach(item => {
        if (item.LogsFeedID <= this.localLogsFeedID) {
          this.tabResultViewed.push(item)
        } else {
          this.tabResultUnviewed.push(item)
        }
      });
    }
    else {
      this.tabResultUnviewed = this.tabResult
    }

    this.tabResultViewedFilter = this.tabResultViewed;
    this.tabResultUnviewedFilter = this.tabResultUnviewed;
  }

  getLogIcon(objectType) {
    if (objectType == "Account")
      return "fa fa-lock";
    if (objectType == "Contact")
      return "fa fa-user";
    if (objectType == "Agreement")
      return "fas fa-file-certificate";
    if (objectType == "Device")
      return "fas fa-server ";
    if (objectType == "Configuration")
      return "fa fa-configobject ";
    if (objectType == "Facilitie")
      return "fa fa-facility ";
    if (objectType == "Cabinet")
      return "fa fa-cabinet ";
    if (objectType == "Form_Instance")
      return "fa icon-form ";
    if (objectType == "IP_Network")
      return "fa fa-ipnetwork ";
    if (objectType == "Site")
      return "fa fa-building ";
    if (objectType == "KB")
      return "fa fa-kb ";
    if (objectType == "Company")
      return "fa fa-company ";
    if (objectType == "Synopsis")
      return "fa-solid fa-warehouse-full ";

    return "fa fa-lock";
  }

  getLogType(logType) {
    if (logType == 'View')
      return 'Viewed';
    else if (logType == 'Add')
      return 'Added';
    else if (logType == 'Edit')
      return 'Edited';
    else
      return logType;
  }
  objectLink(link, clientId, objectType, objectID) {
    var baseURL = this.config.config.clientBaseURL;

    if (objectType == ObjectType.Company) {
      link = '/app/companies/' + clientId;
    }
    else if (objectType == ObjectType.Form || objectType == ObjectType.FormInstance || objectType == ObjectType.Form_Instance) {
      link = '/app/forms/' + clientId + '/' + objectID;
    }
    else if (objectType == ObjectType.Account) {
      link = '/app/accounts/' + clientId + '/' + objectID;
    }
    else if (objectType == ObjectType.Device) {
      link = '/app/devices/' + clientId + '/' + objectID;
    }
    else if (objectType == ObjectType.Agreement) {
      link = '/app/agreements/' + clientId + '/' + objectID;
    }
    else if (objectType == ObjectType.ConfigObject || objectType == ObjectType.Configuration) {
      link = '/app/configurations/' + clientId + '/' + objectID;
    }
    else if (objectType == ObjectType.Contact) {
      link = '/app/contacts/' + clientId + '/' + objectID;
    }
    else if (objectType == ObjectType.Site) {
      link = '/app/sites/' + clientId + '/' + objectID;
    }
    else if (objectType == ObjectType.Cabinet) {
      link = '/app/cabinets/' + clientId + '/' + objectID;
    }
    else if (objectType == ObjectType.Document) {
      link = '/app/documents/' + clientId + '/' + objectID;
    }
    else if (objectType == ObjectType.KB) {
      link = '/app/kbs/' + clientId + '/' + objectID;
    }
    else if (objectType == ObjectType.IPNetwork || objectType == ObjectType.IP_Network) {
      link = '/app/ipnetworks/' + clientId + '/' + objectID;
    }
    else if (objectType == ObjectType.Facility) {
      link = '/app/facilities/' + clientId + '/' + objectID;
    }
    else {
      return;
    }
    if (link && baseURL)
      window.open(baseURL+link, '_blank');
  }
  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoments = response.DatePickerFormat;
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
      });
  }


}


