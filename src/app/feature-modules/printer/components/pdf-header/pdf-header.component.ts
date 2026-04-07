import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'pdf-header',
  templateUrl: './pdf-header.component.html',
  styleUrls: ['./pdf-header.component.scss']
})
export class PdfHeaderComponent implements OnInit {
  @Input() title: string;
  @Input() description: string;
  icon: string = "fa fa-lock";
  @Input() itemType: string;
  constructor() { }

  ngOnInit() {

  }

  getIcon() {
    if (this.itemType == "Accounts")
      return "fa fa-lock";
    if (this.itemType == "Contacts")
      return "fa fa-user";
    if (this.itemType == "Agreements")
      return "fas fa-file-certificate";
    if (this.itemType == "Devices")
      return "fas fa-server";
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
    if (this.itemType == "Company")
      return "fa fa-company";
    if (this.itemType == "Synopsis")
      return "fa-solid fa-warehouse-full";

    return "fa fa-lock";
  }
  getTitle(title) {
    if (title.includes('IPNetwork')) {
      return title.replace('IPNetwork', 'IP Network');
    }
    else if (title.includes('IP_Networks')) {
      return title.replace('IP_Networks', 'IP Network');
    }
    else {
      return title;
    }
  }


}
