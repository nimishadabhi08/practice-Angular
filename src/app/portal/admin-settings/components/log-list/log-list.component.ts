import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { AppConfig } from '../../../../app.config';
import { LogItem, UserAccessLog, AdminAccessLog, LoginLogoutLog, PasswordAccessLog } from '../../security/log/models/generate-logs.model';
import { ExportCSVService } from '../../../../shared/export-csv.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: "log-list-modal",
  templateUrl: "./log-list.component.html",
  styleUrls: ["../../../portal.style.scss"],
  encapsulation: ViewEncapsulation.None,
})
export class LogListModal implements OnInit {
  @ViewChild("modal", { static: true }) public modal: ModalDirective;

  public userAccessLogs: UserAccessLog[];
  public adminAccessLogs: AdminAccessLog[];
  public loginLogoutLogs: LoginLogoutLog[];
  public passwordAccessLogs: PasswordAccessLog[];
  public passwordChangesLogs: LogItem[];

  constructor(public config: AppConfig, public exportCSV: ExportCSVService, public _translate: TranslateService) {}

  ngOnInit() {}

  public show(
    userAccessLogs?: LogItem[],
    adminAccessLogs?: LogItem[],
    loginLogoutLogs?: LogItem[],
    passwordAccessLogs?: LogItem[],
    passwordChangesLogs?: LogItem[]
  ) {
    this.init();

    if (userAccessLogs) {
      // userAccessLogs.shift();

      const groups = userAccessLogs.reduce((r, a) => {
        r[a.GroupName] = [...(r[a.GroupName] || []), a];
        return r;
      }, {});

      for (const key in groups) {
        const userAccessLog = {
          Items: [],
        };
        userAccessLog.Items = [...groups[key]];
        this.userAccessLogs.push(userAccessLog);
      }
    }

    if (adminAccessLogs) {
      // adminAccessLogs.shift();

      const groups = adminAccessLogs.reduce((r, a) => {
        r[a.GroupName] = [...(r[a.GroupName] || []), a];
        return r;
      }, {});

      for (const key in groups) {
        const adminAccessLog = {
          Items: [],
        };
        adminAccessLog.Items = [...groups[key]];
        this.adminAccessLogs.push(adminAccessLog);
      }
    }

    if (loginLogoutLogs) {
      // loginLogoutLogs.shift();

      const groups = loginLogoutLogs.reduce((r, a) => {
        r[a.GroupName] = [...(r[a.GroupName] || []), a];
        return r;
      }, {});

      for (const key in groups) {
        const loginLogoutLog = {
          Items: [],
        };
        loginLogoutLog.Items = [...groups[key]];
        this.loginLogoutLogs.push(loginLogoutLog);
      }
    }

    if (passwordAccessLogs) {
      //  passwordAccessLogs.shift();

      const groups = passwordAccessLogs.reduce((r, a) => {
        r[a.GroupName] = [...(r[a.GroupName] || []), a];
        return r;
      }, {});

      for (const key in groups) {
        const pwAccessLog = {
          Items: [],
        };
        pwAccessLog.Items = [...groups[key]];
        this.passwordAccessLogs.push(pwAccessLog);
      }
    }

    if (passwordChangesLogs) {
      // passwordChangesLogs.shift();
      passwordChangesLogs.forEach((log) => {
        log["dateTime"] = new Date(log.Date + " " + log.Time);
      });
      this.passwordChangesLogs = passwordChangesLogs.sort(
        (a, b) =>
          new Date(b["dateTime"]).getTime() - new Date(a["dateTime"]).getTime()
      );
    }

    this.modal.show();
  }

  public close() {
    this.modal.hide();
  }

  private init() {
    this.userAccessLogs = [];
    this.adminAccessLogs = [];
    this.loginLogoutLogs = [];
    this.passwordAccessLogs = [];
    this.passwordChangesLogs = [];
  }

  public navigateToURL(url: string): void {
    url = this.config.config.rootURL + url;
    window.open(url, "_blank");
  }

  exportToCsv(csv: any[], fileName: string, type: string): void {
    let csvData = [];
    if (type === 'userAccessLogs' || type === 'adminAccessLogs') {
      csv.forEach(data => {
        csvData.push({
          [this._translate.instant('langDate')]: data.Date,
          [this._translate.instant('langTime')]: data.Time,
          [this._translate.instant('langIP')]: data.IP,
          [this._translate.instant('langTitle')]: data.Title,
        })
      });
    } else if(type === 'loginLogoutLogs') {
      csv.forEach(data => {
        csvData.push({
          [this._translate.instant('langDate')]: data.Date,
          [this._translate.instant('langTime')]: data.Time,
          [this._translate.instant('langIP')]: data.IP,
          [this._translate.instant('langUsername')]: data.UserName,
          [this._translate.instant('langLogType')]: data.LogType
        })
      });
    } else if(type === 'passwordAccessLogs') {
      csv.forEach(data => {
        csvData.push({
          [this._translate.instant('langDate')]: data.Date,
          [this._translate.instant('langTime')]: data.Time,
          [this._translate.instant('langLog')]: data.LogType,
          [this._translate.instant('langCompany')]: data.ClientNName,
          [this._translate.instant('langName')]: data.ObjectName,
          [this._translate.instant('langReason')]: data.Reason
        })
      });
    } else if(type === 'passwordChangesLogs') {
      csv.forEach(data => {
        csvData.push({
          [this._translate.instant('langDate')]: data.Date,
          [this._translate.instant('langTime')]: data.Time,
          [this._translate.instant('langLog')]: data.LogType,
          [this._translate.instant('langCompany')]: data.ClientNName,
          [this._translate.instant('langDeviceAccountname')]: data.ObjectName,
          [this._translate.instant('langOldUsername')]: data.OldUsername,
          [this._translate.instant('langNewUsername')]: data.NewUsername,
          [this._translate.instant('langOldPassword')]: data.OldPassword,
          [this._translate.instant('langNewPassword')]: data.NewPassword
        })
      });
    } else {
      console.error('type not found');
    }
    this.exportCSV.downloadCsv(csvData, `${fileName}.csv`);
  }
}
