import { ModalsService } from "../../core/services/modals/modals.service";
import Swal from "sweetalert2";
import { Helpers } from "../../core/helpers/customHelpers";
import { FieldUpdate } from "../../shared/models/custom-template.model";
import { DefaultPriorities } from "../../core/services/modals/default-priorities.enum";
import { TranslateService } from "@ngx-translate/core";
import { Utilities } from "../../services/utilities";
import { ExpirationNotificationComponent } from "../../shared/expiration-notification/expiration-notification.component";
import { ViewChild, Directive } from "@angular/core";
import { GlobalConstants } from "../../core/helpers/global-constants";

@Directive()
export class PortalEditBase {
  private _observer: MutationObserver;
  public draftInterval: any;
  public templateFieldsUpdates: any[] = [];
  isSheetTab: boolean = false;
  isDrawTab: boolean = false;
  private loadedTabs: string[] = [];
  currentTab: string;
  public PasswordAccess: boolean = false;
  public _modals: ModalsService;
  protected utilities: Utilities;
  public ExpiringFrequency: any;
  public newExpiringFrequency: any='';
  public exipireNotifValue: string;
  public expirationOptions: any[] = [];

  public oldType: string = '';
  public oldClientId: string = '';

  public toggleTemplateID: boolean = false;
  public template: any;
  public objectType: any;
  showAllTab: boolean = false;
  isNoteThere: boolean = false;
  isExpiredDefaultSelect : boolean = false;
  @ViewChild('expirationModal', { static: true }) expirationModal: ExpirationNotificationComponent;

  public relationshipSearchValue: string;

  public loadDate: boolean = false;
  public templates: any;
  templatesList: any;
  public newNotes: any;
  isUserGroupsAdd: boolean = false;
  paginationObject: any = 0;
  constructor(
    modals: ModalsService,
    utilities?: Utilities
  ) {
    this._modals = modals;
  }

  public handleDraftInterval() {
    const notesTab = document.querySelector('#tab-Notes-edit');

    this._observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (!notesTab.classList.contains('active')) {
          this.clearDraftInterval();
        }
      });
    });

    this._observer.observe(notesTab, {
      attributes: true,
      childList: true,
      characterData: true
    });
  }

  public disconnectObserver() {
    this._observer.disconnect();
  }

  public clearDraftInterval() {
    if (this.draftInterval) {
      clearInterval(this.draftInterval);
    }
  }


  public showLocalCredentialsNotes(record) {
    this._modals.enqueue({
      title: "Notes",
      html: "<div style='text-align:left'>" + record.Notes.replace(/\r\n/g, "<br>").replace(/\n/g, "<br>") + "</div>",
      showCloseButton: true,
      showConfirmButton: false,
      width: 650
    }).subscribe();
  }

  onSheetsClick() {
    this.isSheetTab = true;
  }

  /**
   * Callback when a field has been updated.
   * 
   * @param updates is the updates array for the fields.
   */
  onTemplateFieldsUpdate(updates: FieldUpdate[]) {
    this.templateFieldsUpdates = Helpers.handleTemplateFieldUpdates(updates, this.templateFieldsUpdates);
  }

  /**
   * Prompts the user to confirm the draft or publishing of notes.
   * 
   * @param draftExists indicates if there is an existing draft
   * @param notes is the new notes object
   * @param oldNotes is the old notes object
   * @returns a Promise of this execution
   */
  async confirmNotesDraft(draftExists, notes, oldNotes) {
    if (draftExists) {
      const { result } = await this._modals.enqueue({
        title: 'Do you want to publish the draft?',
        confirmButtonText: `Publish Now`,
        cancelButtonText: `Publish Later`,
        showCancelButton: true,
      }, DefaultPriorities.CONFIRM_NOTES_DRAFT).toPromise();
      if (result.isConfirmed) {
        return {
          notes: notes,
          save_draft: true
        }
      }
      else {
        return {
          notes: oldNotes,
          save_draft: false
        }
      }
    }
    else {
      return new Promise<any>(resolve => {
        resolve({
          notes: notes,
          save_draft: true
        });
      });
    }
  }

  /**
   * Returns if the tab data should be loaded.
   * 
   * @param tab is the tab name to verify
   * @returns true if tab hasnt been loaded, otherwise false
   */
  shouldLoadTab(tab: string) {
    if (this.loadedTabs.includes(tab)) {
      return false;
    }
    else {
      return true;
    }
  }

  /**
   * Saves the tab name into a local array to prevent loading data twice.
   * 
   * @param tab is the tab name to save
   */
  saveLoadedTab(tab: string) {
    if (!this.loadedTabs.includes(tab)) {
      this.loadedTabs.push(tab);
    }
  }

  /**
   * Sets the active tab inside the component.
   * 
   * @param tab is the tab to be marked as active
   */
  setCurrentTab(tab: string) {
    this.currentTab = tab;
  }

  public CheckPasswordAccess(response, current_user) {
    this.PasswordAccess = Helpers.CheckPasswordAccess(response, current_user);
  }

  clearNoteBitLocalStorage(type, itemID, Notes?) {
    const NoteWasViewedAt = JSON.parse(localStorage.getItem(type + `Note-${itemID}`));
    if (NoteWasViewedAt) {
      if (NoteWasViewedAt.Notes && (Notes != NoteWasViewedAt.Notes))
        localStorage.removeItem(type + `Note-${itemID}`);
    }
  }

  public prompt2FA(credentialID, credentialType, clientId = null, twoFAType = "", service: any, isOTP: boolean = false) {
    var promise = new Promise((resolve, reject) => {
      this._modals.enqueue({
        title: "Enter 2FA Code",
        input: 'text',
        inputAttributes: {
          autocapitalize: 'off'
        },
        showCancelButton: false,
        confirmButtonText: 'Submit',
        showLoaderOnConfirm: true,
        preConfirm: (reason) => {
          return new Promise(function (resolve, reject) {
            if (reason) {
              if (isOTP) {
                service.getOTP(clientId,credentialType, credentialID, twoFAType, reason)
                  .subscribe(response => {
                    if (response) {
                      if (response.hasOwnProperty("2FARequired")) {
                        reject(response.Error || "Invalid OTP / 2FA");
                      }
                      else {
                        resolve(response)
                      }
                    }
                    else {
                      reject('Some error occurs while submit reason!');
                    }
                  }, error => {
                    reject(error);
                  });
              }
              else {
                service.getPassword(credentialID, credentialType, clientId, twoFAType, reason)
                  .subscribe(response => {
                    if (response) {
                      if (response.hasOwnProperty("2FARequired")) {
                        reject(response.Error || "Invalid OTP / 2FA");
                      }
                      else {
                        resolve(response)
                      }
                    }
                    else {
                      reject('Some error occurs while submit reason!');
                    }
                  }, error => {
                    reject(error);
                  });
              }
            }
            else
              reject("Please input OTP / 2FA");
          }).catch(error => {
            Swal.showValidationMessage(error)
          });
        },
        allowOutsideClick: () => !Swal.isLoading()
      }, DefaultPriorities.TWOFA_INPUT_PROMPT).subscribe(({ result }) => {
        if (result.isConfirmed) {
          resolve(result.value);
        }
        else
          reject("");
      });
    })

    return promise;

  }

  public usescapeHTML(translateValue) {
    if (translateValue && translateValue.includes('&quot;'))
      translateValue = translateValue.replaceAll('&quot;', '"');
    if (translateValue && translateValue.includes('&apos;'))
      translateValue = translateValue.replaceAll('&apos;', "'");
    if (translateValue && translateValue.includes('&lt;'))
      translateValue = translateValue.replaceAll('&lt;', '<');
    if (translateValue && translateValue.includes('&gt;'))
      translateValue = translateValue.replaceAll('&gt;', '>');
    if (translateValue && translateValue.includes('&amp;quot;'))
      translateValue = translateValue.replaceAll('&amp;quot;', '"');
    if (translateValue && translateValue.includes('&amp;apos;'))
      translateValue = translateValue.replaceAll('&amp;apos;', "'");
    if (translateValue && translateValue.includes('&amp;lt;'))
      translateValue = translateValue.replaceAll('&amp;lt;', '<');
    if (translateValue && translateValue.includes('&amp;gt;'))
      translateValue = translateValue.replaceAll('&amp;gt;', '>');
    if (translateValue && translateValue.includes('&amp;'))
      translateValue = translateValue.replaceAll('&amp;', '&');
    if (translateValue && translateValue.includes('&#186;'))
      translateValue = translateValue.replaceAll('&#186;', 'º');
    if (translateValue && translateValue.includes('&#163;'))
      translateValue = translateValue.replaceAll('&#163;', '£');
    return translateValue;
  }


  public templateTabActive() {
    setTimeout(() => {
      var d = this.utilities.getTabNameIdentifier(this.template);
      if (document.getElementById('tab-General-edit')) {
        document.getElementById('tab-General-edit').className = 'tab-pane';
        document.getElementById('tabName-General').className = 'nav-link';
      }

      if (document.getElementById(d)) {
        document.getElementById(d).className = 'nav-link active';
        document.getElementById('tab-CustomTemplate-' + this.template.TabID + '-edit').className = 'tab-pane show active';
      }
    }, 500);
}
  handleExpireFrequencyDropdown(response, type) {
    if (!type)
      type = this.objectType;

    var defaultValue;
    var setting = GlobalConstants.settings;
    if (setting && type == 'Account') {
      defaultValue = setting.ExpiringAccountFrequency;
    }
    else if (setting && type == 'Agreement') {
      defaultValue = setting.ExpiringAgreementFrequency;
    }
    else if (setting && type == 'Config') {
      defaultValue = setting.ExpiringConfigObjectFrequency;
    }
    else if (setting && type == 'Device') {
      defaultValue = setting.ExpiringDeviceFrequency;
    }
    else if (setting && type == 'Document') {
      defaultValue = setting.ExpiringDocumentFrequency;
    }
    else if (setting && type == 'Kb') {
      defaultValue = setting.ExpiringKBFrequency;
    }

    this.expirationOptions = [];
    if (response.Dropdowns) {
      response.Dropdowns.filter(y => {
        if (y.ExpiringFrequencies) {
          y.ExpiringFrequencies.forEach((item: any) => {
           
            if (item.Text && item.Text.includes('Week') && !item.Text.includes('Expiring in 1 Week')) {
              var textToReplace = item.Text.replace("Week", "Weeks");
              item.Text = textToReplace;
            }


            if (item.Text && item.Text.includes('Expiring Tomorrow')) {
              var textToReplace = item.Text.replace("Expiring Tomorrow", "Expiring in 1 day");
              item.Text = textToReplace;
            }

            if (item.Value == defaultValue) {
              this.expirationOptions.push({
                label: 'Use Default in Admin Settings',
                value: null
              });
            }

              this.expirationOptions.push({
                label: item.Text,
                value: item.Value
              });
          });
        }
      })
    }
  }

  openExpirationModal() {
    var updatedExpirationValue;
    if (this.newExpiringFrequency) {
      var exipireNotifObj = this.expirationOptions.find((obj) => obj.value == this.newExpiringFrequency);
      if (exipireNotifObj) {
        updatedExpirationValue = {
          label: exipireNotifObj.label,
          value: exipireNotifObj.value
        }
      }
    }
    else if (this.isExpiredDefaultSelect) {
      var exipireNotifObj = this.expirationOptions.find((obj) => (obj.value == ' ' || obj.value == null));
      if (exipireNotifObj) {
        updatedExpirationValue = {
          label: exipireNotifObj.label,
          value: exipireNotifObj.value
        }
      }
    }
    else if (this.ExpiringFrequency!=null) {
      var exipireNotifObj = this.expirationOptions.find((obj) => obj.value == this.ExpiringFrequency);
      if (exipireNotifObj) {
        updatedExpirationValue = {
          label: exipireNotifObj.label,
          value: exipireNotifObj.value
        }
      }
    } else if (this.ExpiringFrequency == null) {
      var exipireNotifObj = this.expirationOptions.find((obj) => (obj.value == ' ' || obj.value == null));
      if (exipireNotifObj) {
        updatedExpirationValue = {
          label: exipireNotifObj.label,
          value: exipireNotifObj.value
        }
      }
    }
    else
      updatedExpirationValue = null;

    this.expirationModal.show(updatedExpirationValue);
  }

  updateExpirationValue(exipireNotifObj) {
    if (exipireNotifObj) {
      if (!exipireNotifObj.label) {
        this.exipireNotifValue = '';
        this.isExpiredDefaultSelect = true;
      }
      else if (exipireNotifObj.label.includes('Use Default in Admin Settings')) {
        this.exipireNotifValue = '';
        this.isExpiredDefaultSelect = true;
      }
      else {
          this.exipireNotifValue = 'Notify ' + exipireNotifObj.label;
          this.isExpiredDefaultSelect = false;
        }

        if (this.exipireNotifValue.includes('Do Not Notify')) {
          this.exipireNotifValue = "Do Not Notify";
      }

        this.newExpiringFrequency = exipireNotifObj.value;
      }
  }

  setCustomExpireNotification(response, type) {
    this.handleExpireFrequencyDropdown(response, type);
    this.newExpiringFrequency = '';
    this.ExpiringFrequency = response.ExpiringFrequency;
    if (this.ExpiringFrequency == null) {
      this.exipireNotifValue = null;
    } else {
      if (this.expirationOptions) {
        var exipireNotifObj = this.expirationOptions.find((obj) => obj.value == this.ExpiringFrequency);
        if (exipireNotifObj) {
          if (exipireNotifObj.label.includes('Use Default in Admin Settings'))
            var selectedUIExpirationLabel = exipireNotifObj.label.replace("Use Default in Admin Settings", "");

          this.exipireNotifValue = selectedUIExpirationLabel ? 'Notify ' + selectedUIExpirationLabel : '' + exipireNotifObj.label;
          if (this.exipireNotifValue.includes('Do Not Notify')) {
            this.exipireNotifValue = "Do Not Notify";
          }
        }
      }
    }
  }

  updateAddressText(address) {
    if (address) {
      address.forEach((add) => {
        var string = '';
        var splitArray = add.label.split(',');
        if (splitArray && (splitArray[0] == ' ' || splitArray[0] == "  ")) {
          splitArray.forEach((str) => {
            string += str;
          });
          add.label = string.trim();
        }
        else
          add.label = add.label;

      });
    }
  }

  ShowAllTabs(tabs) {
    this.showAllTab = true;
    tabs.forEach((tab) => {
      if (tab.TabType != 'CustomFields')
        tab['show'] = true;
      else
        tab['show'] = false;
    });

  }
  
  ShowLessTabs(tabs, type?, isNote = false, detailedNotes?) {
    this.showAllTab = false;
    if (tabs) {
      tabs.forEach((tab) => {
        if (tab.TabType == "Tab") {
          if (tab.TabName == 'Notes - Editor' || tab.TabName == 'Document - Editor') {
            if (isNote)
              tab['show'] = true;
            else
              tab['show'] = false;  
          }
          else if (type == 'Account' && (tab.TabName == 'General' || tab.TabName == '2FA QR Code' || tab.TabName == 'Credentials' || tab.Count >= 1)) {
            tab['show'] = true;
          }
          else if (type == 'Contact' && (tab.TabName == 'General' || tab.TabName == 'Contact Info' || tab.Count >= 1)) {
            tab['show'] = true;
          }
          else if (type == 'Config' && (tab.TabName == 'General' || tab.TabName == 'Services' ||tab.TabName == 'Credentials' || tab.Count >= 1)) {
            tab['show'] = true;
          }
          else if (type == 'Device' && (tab.TabName == 'General' || tab.TabName == 'Credentials' || tab.TabName == 'Hardware' || tab.TabName == 'Management' || tab.TabName == 'Services' || tab.TabName == 'Device Configuration' || tab.Count >= 1)) {
            tab['show'] = true;
          }
          else if (type == 'Document' && (tab.TabName == 'General' || tab.TabName == 'Document - Editor' || tab.TabName == 'Folders' || tab.TabName == 'Interaction' || tab.Count >= 1)) {
            tab['show'] = true;
          }
          else if (type == 'KB' && (tab.TabName == 'General' || tab.TabName == 'KB Article' || tab.TabName == 'Folders' || tab.TabName == 'Interaction' || tab.TabName == 'KB Article' || tab.Count >= 1)) {
            tab['show'] = true;
          }
          else if (type == 'Cabinet' && (tab.TabName == 'General' || tab.TabName == 'Assign Devices' || tab.Count >= 1)) {
            tab['show'] = true;
          }
          else if (type == 'Facility' && (tab.TabName == 'General' || tab.TabName == 'Assign Devices' || tab.Count >= 1)) {
            tab['show'] = true;
          }
          else if (type == 'IP' && (tab.TabName == 'General' || tab.TabName == 'Assign Devices' || tab.Count >= 1)) {
            tab['show'] = true;
          }
          else if (type == 'Site' && (tab.TabName == 'General' || tab.TabName == 'Assign Devices' || tab.Count >= 1)) {
            tab['show'] = true;
          }
          else if (type == 'Agreement' && (tab.TabName == 'General' || tab.Count >= 1)) {
            tab['show'] = true;
          }
          else
            tab['show'] = false;
        }
        else if (tab.TabType == 'Templates')
          tab['show'] = true;
        else
          tab['show'] = false;
      });
    }
  }

  checkRelationAdded(relationshipInfo,selectedRelation) {
    if (this.relationshipSearchValue) {
      if (relationshipInfo && relationshipInfo.length > 0 && selectedRelation) {
        var isvalue = relationshipInfo.find((rel) => rel.id == selectedRelation.id);
        if (!isvalue) 
          return true;
        else 
          return false
      }
      else
        return true;
    }
    else
      return false;

  }

  ontemplateShare(data) {
    this.templates = data;
  }
  filterTemplateFieldBaseOnVisible() {
    var isVisbleFalse = this.templates.filter((temp) => temp.Visible == false);
    this.templateFieldsUpdates.forEach((field) => {
      field.Field['visible'] = true;
    })
    if (this.templateFieldsUpdates && isVisbleFalse) {
      isVisbleFalse.forEach((tempFields) => {
        if (tempFields && tempFields.Fields) {
          tempFields.Fields.forEach((mainField) => {
            var isVisbleHideForFieldIndex = this.templateFieldsUpdates.findIndex((field) => field.Field.FieldID == mainField.FieldID)
            if (isVisbleHideForFieldIndex != -1)
              this.templateFieldsUpdates[isVisbleHideForFieldIndex].Field['visible'] = false;
          });
        }
      });
    }
  }
  onTemplateEmit(event) {
    this.templatesList = event;
  }
}
