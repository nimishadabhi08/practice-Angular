import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { Relationship } from '../../../../shared/models/relationship.model';
import { Configuration, Device } from '../../../../shared/models/device.model';
import { Folder } from '../../../../shared/models/folder.model';
import { Interaction } from '../../../../shared/models/interaction.model';
import { LocalCredential } from '../../../../shared/models/local-credential.model';
import { PrintableCustomTemplate } from '../../../../shared/models/printable-custom-template.model';
import { ObjectNote } from '../../../../shared/models/object-note.model';
import { Service } from '../../../../shared/models/service.model';
import { NetworkInterface } from '../../../../shared/models/network-interface.model';
import { PrinterUtility } from '../../printer-utility';
import { Helpers } from '../../../../core/helpers/customHelpers';
import { DomSanitizer } from '@angular/platform-browser';
import { AppConfig } from '../../../../app.config';
declare let moment: any;

@Component({
  selector: 'app-device',
  templateUrl: './device.component.html',
  styleUrls: ['./device.component.scss']
})
export class DeviceTemplateComponent implements OnInit {
  public moment = moment;
  @ViewChild('content', { static: true }) content: ElementRef;
  @Input() object: Device;
  @Input() relationships: Relationship[];
  @Input() folders: Folder[];
  @Input() contactConfigurations: Configuration[];
  @Input() interactions: Interaction[];
  @Input() credentials: LocalCredential[];
  @Input() customTemplates: PrintableCustomTemplate[];
  @Input() dateFormatForMoment: string;
  @Input() objectNotes: ObjectNote[];
  @Input() services: Service[];
  @Input() networkInterfaces: NetworkInterface[];
  @Input() displayFooter: boolean = true;
  @Input() LinebreakDevice: boolean = true;
  footerImg: string = '';
  readonly baseURL = this._config.config.rootURL;
  DMURLSData: any[] = [];
  valueAvilable: boolean = true;
  constructor(
    public utility: PrinterUtility,
    private sanitizer: DomSanitizer,
    private _config: AppConfig
  ) { }

  ngOnInit() {
  }
  getTitle(title) {
    return Helpers.getTitle(title);
  }
  sanitizeUrl(url: string) {
    return this.sanitizer.bypassSecurityTrustUrl(url);
  }
  getData(data) {
    data.DMURLs.map((col) => {
      col.IPIcon = "";
      col.PreferredAccessURL = col.URL;
      Helpers.getPreferredAccessNew(this.baseURL, col);
   });
    return data.DMURLs;
  }
  chekedValueExits(customTemplate) {
   
    this.valueAvilable = false;
    if (customTemplate && customTemplate.sections.length>0) {
      customTemplate.sections.forEach((section, index) => {
        section.Fields.forEach((field, index) => {
          if (field.FieldValue != null) {
            this.valueAvilable = true;
          }
          if (field.FieldType == 'option' && field.FieldValues.length > 0) {
            this.valueAvilable = true;
          }

          if (field.FieldType == 'bool' && (field.FieldValue == true || field.FieldValue == false)) {
            this.valueAvilable = true;
          }
        });
      });
    }
    return this.valueAvilable;
  }

}
