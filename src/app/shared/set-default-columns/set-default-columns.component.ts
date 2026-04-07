import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { clone } from 'lodash';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { LoaderService } from '../../components/loader/loader.service';
import { Helpers } from '../../core/helpers/customHelpers';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { PrimeOption } from '../models/prime-option.model';
import { SharedService } from '../shared.service';

@Component({
  selector: 'app-set-default',
  templateUrl: './set-default-columns.component.html',
  styleUrls: ['./set-default-columns.component.scss']
})
export class SetDefaultColumnComponent implements OnInit {
  @ViewChild('SetDefaultColumn', { static: true }) public SetDefaultColumn: ModalDirective;
  @Output() saveDefaultColumns: EventEmitter<any> = new EventEmitter<any>()
  @Output() saveDefaultAllColumns: EventEmitter<any> = new EventEmitter<any>()
  objectName: string;
  typeId: any;
  type: any;
  defaultValue: any;
  selectedColumns: any;
  constructor(private helpers: Helpers, private sharedService: SharedService, private loader: LoaderService,
    private _toastr: ToastrService, private translate: TranslateService, public router: Router) {
  }
  ngOnInit() {

  }
  show(objectName: string, type: any, typeId: any, selectedColumns:any): void {
    this.refresh();
    this.SetDefaultColumn.show();
    this.objectName = objectName;
    this.typeId = typeId;
    this.type = type;
    this.selectedColumns = selectedColumns;
  }

  close(): void {
    this.refresh();
    this.SetDefaultColumn.hide();
  }
  refresh() {
    this.objectName = '';
    this.typeId = '';
  }

  setDefaultColumn(): void {
    if (this.defaultValue == 'All') {
      const object = {
        selectedColumns: this.selectedColumns,
        setColumnObjectValue: this.objectName +'-All',
        objectName: this.objectName
      }
      this.saveDefaultColumns.emit(object);
    } else {
      const object = {
        selectedColumns: this.selectedColumns,
        setColumnObjectValue: this.objectName + '-' + this.typeId,
        objectName: this.objectName
      }
      this.saveDefaultColumns.emit(object);
    }
    this.close();
}
  setDefaultValue(event) {
    this.defaultValue = event.target.value;
  }
}
