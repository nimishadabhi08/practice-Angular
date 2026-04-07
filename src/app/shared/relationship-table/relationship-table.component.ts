import { Component, OnInit, ViewEncapsulation, Input, Output, EventEmitter } from '@angular/core';
import { Relationship } from '../models/relationship.model';
import { Utilities } from '../../services/utilities';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { CurrentCompanyService } from '../../services/current-company.service';
import { Router } from '@angular/router';
import { ObjectType } from '../models/enums/object-type.enum';
import { LoaderService } from '../../components/loader/loader.service';

@Component({
  selector: 'relationship-table',
  templateUrl: './relationship-table.component.html',
  styleUrls: ['../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class RelationshipTableComponent implements OnInit {
  @Input() title: string;
  @Input() relations: Relationship[];
  @Output() openObjectLink: EventEmitter<Relationship> = new EventEmitter<Relationship>();
  loading: boolean = false;
  public objectType = ObjectType;

  constructor(
    private utilities: Utilities,
    public router: Router,
    private currentCompanyService: CurrentCompanyService,
    private loader: LoaderService,
  ) { }

  ngOnInit() {
  }

  getItemName(item) {
    if (item.ItemType != this.objectType.Company && item.ItemType != this.objectType.Client && item.ItemType != "File") {
      if (item.ClientID != GlobalConstants.clientId) {
        if (item.clientname)
          return item.clientname + " - " + item.name;
        else
          return item.name;
      }
    }
    return item.name
  }
  openLink(event, item: Relationship) {
    if (event.target && event.target.nodeName == "TD") {
      if (this.utilities.checkIfNothingSelectedElseCopyToClipboard(event)) {
        if (!item.ClientID) {
          this.router.navigate([this.utilities.getURL(item.ItemType), 0, item.ItemID]);
          return;
        }
        if (GlobalConstants.clientId !== item.ClientID.toString()) {
          this.loader.show();
          this.currentCompanyService.setCurrentCompany(item.ClientID.toString()).subscribe(res => {
            this.loader.hide();
            if (item.ItemType === 'Company') this.router.navigate([this.utilities.getURL(item.ItemType), item.ClientID]);
            else this.router.navigate([this.utilities.getURL(item.ItemType), item.ClientID, item.ItemID]);
          });
        } else {
          this.router.navigate([this.utilities.getURL(item.ItemType), item.ClientID, item.ItemID]);
        }
      }
    }
  }

  getObjectLink(item) {
    if (!item.ClientID) {
      return [this.utilities.getURL(item.ItemType), 0, item.ItemID];
    }

    if (this.title != "Related Companies")
      return [this.utilities.getURL(item.ItemType), item.ClientID, item.ItemID];
    else
      return [this.utilities.getURL(item.ItemType), item.ItemID];
  }

  getIcon(record) {
    if (record) {
      let icon = record.itemImage || record.img || record.icon;
      if (icon) {
        if (icon.indexOf("fa ") > -1 || icon.indexOf("fas ") > -1 || icon.indexOf("far ") > -1) {
          return icon + " mr-1";
        } else {
          return "fa " + icon + " mr-1";
        }
      }
    }
    return "";
  }


  getIconIfPng(itemType:any) {
    if (itemType == "Accounts")
      return "fa fa-lock";
    if (itemType == "Contacts")
      return "fa fa-user";
    if (itemType == "Agreements")
      return "fas fa-file-certificate";
    if (itemType == "Devices")
      return "fas fa-server";
    if (itemType == "Configurations" || itemType=="ConfigObject")
      return "fa fa-configobject";
    if (itemType == "Facilities")
      return "fa fa-facility";
    if (itemType == "Cabinets")
      return "fa fa-cabinet";
    if (itemType == "Form_Instances")
      return "fa icon-form";
    if (itemType == "IPNetwork")
      return "fa fa-ipnetwork";
    if (itemType == "Sites")
      return "fa fa-building";
    if (itemType == "KBs")
      return "fa fa-kb";
    if (itemType == "Company")
      return "fa fa-company";
    if (itemType == "Synopsis")
      return "fa-solid fa-warehouse-full";

    return "fa fa-lock";
  }
}
