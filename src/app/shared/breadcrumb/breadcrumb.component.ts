import { Component, OnInit, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { Breadcrumb } from '../models/breadcrumb.model';
import { CurrentCompanyService } from '../../services/current-company.service';
import { Router } from '@angular/router';
import { PrimeOption } from '../models/prime-option.model';
import { AppConfig } from '../../app.config';
import { GlobalConstants } from '../../core/helpers/global-constants';

@Component({
  selector: 'breadcrumb',
  templateUrl: './breadcrumb.component.html',
  styleUrls: ['./breadcrumb.component.scss'],
})
export class BreadcrumbComponent implements OnInit {
  @Input() breadcrumb: Breadcrumb[];
  @Input() objects: PrimeOption[];
  @Input() selectedObject: string;
  @Output() changeObjectEvent: EventEmitter<string> = new EventEmitter<string>();
  breadcrumbVisible: boolean = true;
  @HostListener('window:resize', ['$event'])
  onResize() {
    var width = window.innerWidth;
    if (width < 768) {
      this.breadcrumbVisible = false;
    }
    else {
      this.breadcrumbVisible = true;
    }
  }
  constructor(
    private currentCompanyService: CurrentCompanyService,
    public router: Router,
    config: AppConfig
  ) {
    var size = config.getScreenSize();
    if (size == 'xs' || size == 'sm' || size == 'md') {
      this.breadcrumbVisible = false;
    } else {
      this.breadcrumbVisible = true;
    }
  }

  ngOnInit() {
  }

  redirectDashboard(item) {
    this.currentCompanyService.clearCurrentCompany();
    this.router.navigate(['/app', 'dashboard']);
  }

  public changeObject(event) {
    const objectId: string = event.value;
    this.changeObjectEvent.emit(objectId);
  }

  getUrlVars(url) {
    var vars = [], hash;
    var hashes = url.slice(url.indexOf('?') + 1).split('&');
    for (var i = 0; i < hashes.length; i++) {
      hash = hashes[i].split('=');
      vars.push(hash[0]);
      vars[hash[0]] = hash[1];
    }
    return vars;
  }


  getNavigateURL(item) {
    var classID = this.getUrlVars(item.Path)["ClassID"];
    if (classID) {
      return item.Path.split("?")[0];
    }
    else
      if (item.Path.indexOf("?Domain=") >= 0)
        return item.Path.split("?")[0];
      else if (item.Path.indexOf("?typeId=") >= 0)
        return item.Path.split("?")[0];
      else
        return item.Path;
  }

  getQueryString(item) {
    var queryParams = {};
    var isExist = false;
    var classID = this.getUrlVars(item.Path)["ClassID"];
    var domain = this.getUrlVars(item.Path)["Domain"];
    var typeId = this.getUrlVars(item.Path)["typeId"];
    var cID = this.getUrlVars(item.Path)["cID"];

    if (classID) {
      queryParams["ClassID"] = classID;
      isExist = true;
    }
    if (typeId) {
      queryParams["typeId"] = typeId;
      isExist = true;
    }
    if (domain) {
      queryParams["Domain"] = domain;
      isExist = true;
    }
    if (classID) {
      queryParams["cID"] = cID;
      isExist = true;
    }

    if (GlobalConstants.clientId) {
      queryParams["ClientID"] = GlobalConstants.clientId;
      isExist = true;
    }

    if (isExist)
      return queryParams;
    else
      return ""
    
  }

  getIcon(icon) {
    if (icon) {
      if (icon.indexOf("fa ") > -1 || icon.indexOf("fas ") > -1 || icon.indexOf("far ") > -1) {
        return icon;
      } else {
        return "fa " + icon;
      }
    }
    return "";
  }
}
