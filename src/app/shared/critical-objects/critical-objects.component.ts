import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { AddEditCriticalObjectComponent } from './add-edit-critical-object/add-edit-critical-object.component';
import { CriticalObject } from '../models/critical-object.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-critical-objects',
  templateUrl: './critical-objects.component.html',
  styleUrls: ['./critical-objects.component.scss']
})
export class CriticalObjectsComponent implements OnInit {
  @ViewChild('addEditCriticalObject', { static: true }) addEditCriticalObject: AddEditCriticalObjectComponent;  
  @Input() criticalObjects: CriticalObject[];
  @Input() displayCount: any;
  @Output() seeAll: EventEmitter<any> = new EventEmitter<any>();
  @Output() deleteCriticalObjectEvent: EventEmitter<string> = new EventEmitter<string>();
  @Output() refreshEvent: EventEmitter<any> = new EventEmitter<any>();
  public _minimumValue: number = 3;
  public editingIsAllowed: boolean = false;
  MinimizeCriticalObject: boolean = false;

  // Confirmation modal related variables
  public isConfirmation: boolean = false;
  public confirmationMessage: string = '';
  public confirmationMessageHeader: string = '';
  public confirmationId: string = '';
  public confirmationType: string = '';
  private _objectID: number;
  private showAllbtn:boolean=false;
  constructor(private router: Router) { }

  ngOnInit() { }

  public _seeAll(count) {
    if(!count)
    {
      this.showAllbtn=true;
    }else{
      this.showAllbtn=false;
    }
    this.setColor();
    this.seeAll.emit(count);
  }

  public addCriticalObject() {
    this.addEditCriticalObject.show();
  }

  public editCriticalObject(criticalObject: CriticalObject) {
    this.addEditCriticalObject.show(criticalObject);
  }

  public deleteCriticalObject(criticalObject: CriticalObject) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Favorite: ${criticalObject.itemtype} - ${criticalObject.item}?`;
    this.confirmationMessageHeader = `Delete Favorite`;
    this.confirmationType = 'DeleteCriticalObject';
    this.confirmationId = criticalObject.CriticalObjectID.toString();
    this._objectID = criticalObject.CriticalObjectID;
  }

  public closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  public confirmationEvent(id: string) {
    switch (this.confirmationType) {
      case 'DeleteCriticalObject': this.confirmDeleteCriticalObject(id);
        break;
    }
  }

  private confirmDeleteCriticalObject(id: string) {
    this.deleteCriticalObjectEvent.emit(id);
  }

  public navigateToObject(criticalObject: CriticalObject) {
    if (criticalObject.itemtype == 'Company') {
      return [`/app/companies/${criticalObject.clientID}`];
    } 

    if (criticalObject.itemtype == 'Article') {
      return [`/app/kbs/${criticalObject.clientID}/${criticalObject.itemid}`];
    } 

    const type = criticalObject.itemtype.toLowerCase().replace(" ", "") + 's';
    return [`/app/${type}/${criticalObject.clientID}/${criticalObject.itemid}`];

  }

  setCollapseExpand() {
    this.MinimizeCriticalObject = !this.MinimizeCriticalObject;
  }

  public allowEditing() {
    this.editingIsAllowed = !this.editingIsAllowed;
  }

  public refresh() {
    this.refreshEvent.emit();
  }

  setColor() {
    var color = localStorage.getItem('dataGridColor');
    var theam = localStorage.getItem('selectedTheme');
    $(document).ready(function () {

      if (color) {
        if (theam != 'Transparent'
          && theam != 'Dark') {
          $('.widget-body a').css({ "color": color });
          $('.widget a').css({ "color": color });
          $('.mob-synopsis-container a').css({ "color": color });
          $('.dasboardbtn').css({ "color": color + '!important;' });
        }
        else if (theam == 'Transparent') {
          $('.widget-body a').css({ "color": "#bce1f4" });
          $('.widget a').css({ "color": "#bce1f4" });
          $('.mob-synopsis-container a').css({ "color": "#bce1f4" });
          $('.dasboardbtn').css({ "color": "#bce1f4!important;" });
        }
        else if (theam == 'Dark') {
          $('.widget-body a').css({ "color": "#4fafe1 " });
          $('.widget a').css({ "color": "#4fafe1 " });
          $('.mob-synopsis-container a').css({ "color": "#4fafe1 " });
          $('.dasboardbtn').css({ "color": "#4fafe1!important;" });
        }
      }
    });
  }

  getName(record) {
    var title = record.itemtype;

    if (record.ObjectTypeClassName) {
      title = record.ObjectTypeClassName;
    }
    else
      title = record.itemtype;


    title = title + " - " + record.ObjectTypeName;
      

    return title;
  }
}
