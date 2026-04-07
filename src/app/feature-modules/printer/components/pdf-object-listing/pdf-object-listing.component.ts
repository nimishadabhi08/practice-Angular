import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { DateFormatService } from '../../../../../../src/app/services/date-format.service';
import { AppConfig } from '../../../../app.config';
import { Helpers } from '../../../../core/helpers/customHelpers';
import {
  accountsColumnsPrint,
  agreementsColumnsPrint,
  cabinetsColumnsPrint,
  ColumnTypesEnum,
  configsColumnsPrint,
  contactsColumnsPrint,
  devicesColumnsPrint,
  documentsColumnsPrint,
  facilitiesColumnsPrint,
  formInstancesColumnsPrint,
  ipNetworksColumnsPrint,
  kbsColumnsPrint,
  sitesColumnsPrint
} from '../../../../portal/utils/datagrid-columns';
import { SharedService } from '../../../../shared/shared.service';
declare let moment: any;
@Component({
  selector: 'app-pdf-object-listing',
  templateUrl: './pdf-object-listing.component.html',
  styleUrls: ['./pdf-object-listing.component.scss']
})
export class PDFObjectListingComponent implements OnInit {
  @ViewChild('content', { static: true }) content: ElementRef;
  moment = moment;
  @Input() itemType: any;
  @Input() title: any;
  @Input() data: any = [];
  @Input() typeCol: any = "";
  @Input() dateFormatForMoment: string;

  private readonly baseURL = this.appConfig.config.rootURL;
  public dateFormatForNg2Datetime: string;

  columns: Array<any>;

  constructor(private translate: TranslateService,
    private _dateFormatService: DateFormatService,
    public sharedService: SharedService,
    public appConfig: AppConfig) {
  }

  iconHTML = (icon = 'fi flaticon-server') => '<i class=\'fa ' + icon + '\'></i>  &nbsp;';
  ipICON = (icon = 'fa fa-link') => '<i class=\'fa rotate-90 ' + icon + '\'></i> ';

  ngOnInit() {
    if (this.itemType == 'Accounts') {
      this.columns = accountsColumnsPrint;
    }
    else if (this.itemType == 'Agreements') {
      this.columns = agreementsColumnsPrint;
    }
    else if (this.itemType == 'Contacts') {
      this.columns = contactsColumnsPrint;
    }
    else if (this.itemType == 'Configurations') {
      this.columns = configsColumnsPrint;
    }
    else if (this.itemType == 'Devices') {
      this.columns = devicesColumnsPrint;
      this.data.map((col) => {
        if (col.PrefferedAccess == null)
          col.PrefferedAccess = "";
        col.ipOriginal = col.ip || "";
        col.ip = (col.ip) ? (this.ipICON() + col.ip) : '';
        col.type = this.iconHTML(col.img) + (col.deviceType ? col.deviceType : '');
        col.inout = col.inout == null ? true : col.inout;
        Helpers.getPreferredAccess(this.baseURL, col);
      });
    }
    else if (this.itemType == 'Document Repositories') {
      this.columns = documentsColumnsPrint;
    }
    else if (this.itemType == 'Facilities') {
      this.columns = facilitiesColumnsPrint;
    }
    else if (this.itemType == 'Cabinets') {
      this.columns = cabinetsColumnsPrint;
    }
    else if (this.itemType == 'Form_Instances') {
      this.columns = formInstancesColumnsPrint;
    }
    else if (this.itemType == 'IP_Networks') {
      this.columns = ipNetworksColumnsPrint;
    }
    else if (this.itemType == 'KBs') {
      this.columns = kbsColumnsPrint;
    }
    else {
      this.columns = sitesColumnsPrint;
    }
    
    this.prepareColumns();
  }

  public getFormattedDisplayName(device: any) {
    if (device.PrefferedAccessDisplay && device.PrefferedAccessDisplay.length > 0) {
      return device.PrefferedAccessDisplay;
    }
    else {
      if ((device.IPLink && device.IPLink.startsWith('COM') || device.PrefferedAccess.startsWith('COM'))) {
        return device.name;
      }
      else {
        return device.IPLink;
      }
    }
  }

  private prepareColumns() {
    this.columns.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });

  }

  private getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  getIcon(record) {
    let icon = record.itemImage || record.img;
    if (icon) {
      if (icon.indexOf("fa ") > -1 || icon.indexOf("fas ") > -1 || icon.indexOf("far ") > -1) {
        return icon;
      } else {
        return "fa " + icon;
      }
    }

    if (this.itemType == "Accounts")
      return "fa fa-lock";
    if (this.itemType == "Contacts")
      return "fa fa-user";
    if (this.itemType == "Agreements")
      return "fas fa-file-certificate";
    if (this.itemType == "Devices")
      return "fa fa-server";
    if (this.itemType == "Configurations")
      return "fa fa-configobject";
    if (this.itemType == "Facilities")
      return "fa fa-facility";
    if (this.itemType == "Cabinets")
      return "fa fa-cabinet";
    if (this.itemType == "Form_Instances")
      return "fa icon-form";
    if (this.itemType == "IP_Networks")
      return "fa fa-ipnetwork";
    if (this.itemType == "Sites")
      return "fa fa-building";
    if (this.itemType == "KBs")
      return "fa fa-kb";

    return "";
  }

  getDistinctType() {

    var uniqueTypes = [];
    this.data.forEach((item: any) => {
        let dataExist = uniqueTypes.filter((obj) => obj.type == item[this.typeCol]);
        if (dataExist && dataExist.length <= 0) {
          uniqueTypes.push(
            {
              type: item[this.typeCol],
              itemImage: item['itemImage'],
              img: item['img']
            });
        }
    });
    return uniqueTypes;
  }

  getFilterData(type) {
    return this.data.filter(col => col[this.typeCol] === type);
  }

  public isUrl(url: string) {
    const test = Helpers.isUrl(url);
    return test;
  }

  getDate(date) {
    try {
      if (date)
        return moment(date).format(this.dateFormatForMoment);

      return date;
    }
    catch (e) {
      return "";
    }
  }
}
