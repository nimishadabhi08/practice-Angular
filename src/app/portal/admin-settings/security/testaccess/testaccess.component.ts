import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { TestAccessService } from './service/testaccess.service';
import { SharedService } from '../../../../shared/shared.service';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { KEYS } from '../../../../services/keys';
import { Utilities } from '../../../../services/utilities';

import {
  TestAccessModel,
  Client,
  User
} from './models/response/testaccess-model';
import { UntypedFormBuilder } from '@angular/forms';
import { LoaderService } from '../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-security-test-access',
  templateUrl: './testaccess.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class TestAccessComponent implements OnInit {


  testAccessModel: TestAccessModel;

  clientOptions: any[] = [];
  objectTypeOptions: any[] = [];
  applyToOptions: any[] = [];
  objectNameList: any[] = [];
  permissionToList: any[] = [];
  userList: any[] = [];

  current_user: any;
  clientID: any = "";
  userID: any = "";
  itemType: any = "";

  applyToNotes: string = "";
  showObjectNameDropdown: boolean = false;
  selectedGroupOrUser: string = "";
  accessText: string = "";
  userError: boolean = false;
  clientError: boolean = false;
  ItemtypeError: boolean = false;
  submitting: boolean = false;
  constructor(
    private service: TestAccessService,
    private toastr: ToastrService,
    private fb: UntypedFormBuilder,
    private sharedService: SharedService,
    private storageManager: LocalStoreManager,
    private utilities: Utilities,
    private loader: LoaderService,
    private translate: TranslateService
  ) {
    //this.getSettings();
  }

  ngOnInit() {
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.getTestAccess();
  }

  public async getTestAccess() {
    try {
      this.loader.show();

      const response = await this.service.getSettings().toPromise();
      this.sharedService.setAdminSettingsTitle(response, this.translate.instant('langtest') + " " + this.translate.instant('langAccess'));
      this.testAccessModel = response;

      this.clientOptions = [{ label: "Select Company", value: "0" }];
      this.objectTypeOptions = [];
      this.userList = [];

      this.userList.push({
        label: "Select User/Group",
        value: ""
      });

      this.testAccessModel.Dropdowns[0].Clients.forEach((item: Client) => {
        this.clientOptions.push({
          label: item.ClientName,
          value: item.ClientID
        });
      });

      this.testAccessModel.Users.forEach((item: User) => {
        this.userList.push({
          label: item.UserFullName,
          value: item.UserID
        });
      });

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingTestAccessError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getTestAccessGetObjects($event) {
    try {

      this.loader.show();

      const response = await this.service.getTestAccessGetObjects(this.clientID).toPromise();

      this.objectNameList = [];

      this.objectNameList.push({
        label: "Select Object",
        value: ""
      });

      response.filter(x => {
        this.objectNameList.push({
          label: x.Label,
          value: x.Value,
        });
      });

    } catch (error) {
      this.toastr.error(this.translate.instant('langObjectsGettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getAccess() {
    try {
      this.submitting = true;
      if (this.fieldValidation()) {
        this.userError = false;
        this.clientError = false;
        this.ItemtypeError = false;
        this.accessText = "";
        this.loader.show();

        const response = await this.service.getTestAccess(this.itemType, this.userID, this.clientID).toPromise();
        //commented for ITP3-2850
        //const response = await this.service.getTestAccess(this.itemType, "54", this.clientID).toPromise();


        if (response.Status === true) {
          var themeSettings = this.storageManager.localStorageGetItem('themeSettings');
          if (themeSettings) {
            themeSettings = JSON.parse(themeSettings);
            if (themeSettings.layout == "Dark") {
              response.Message = response.Message.replace(/font color=black/g, 'font color=white')
            }
          }
          this.accessText = response.Message;
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langGettingAccessError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingAccessError'));
      throw error;
    } finally {
      this.submitting = false;
      this.loader.hide();
    }
  }

  fieldValidation() {
    var isValid = true;

    if (this.userID == null || this.userID == "") {
      this.userError = true;
      isValid = false;
    }

    if (this.clientID == null || this.clientID == "") {
      this.clientError = true;
      isValid = false;
    }

    if (this.itemType == null || this.itemType == "") {
      this.ItemtypeError = true;
      isValid = false;
    }
    return isValid
  }


  onDropdownChange(isUser = false, isClient = false, isItemtype = false) {
    if (isUser) {
      this.userError = false;
      if (this.userID == null || this.userID == "")
        this.userError = true;
    }
    else if (isClient) {
      this.clientError = false;
      if (this.clientID == null || this.clientID == "")
        this.clientError = true;
    }
    else if (isItemtype) {
      this.ItemtypeError = false;
      if (this.itemType == null || this.itemType == "")
        this.ItemtypeError = true;
      }
  }
}
