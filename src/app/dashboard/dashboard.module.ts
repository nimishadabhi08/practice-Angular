import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import 'jquery.animate-number/jquery.animateNumber.js';
// import 'jQuery-Mapael/js/jquery.mapael.js';
// import 'jQuery-Mapael/js/maps/usa_states';
// import 'bootstrap_calendar/bootstrap_calendar/js/bootstrap_calendar.js';
import 'metrojs/release/MetroJs.Full/MetroJs';

import { DashboardComponent } from './dashboard.component';
import { WidgetModule } from '../layout/widget/widget.module';
import { UtilsModule } from '../layout/utils/utils.module';
import { DashboardService } from './dashboard.service';
import { AddEditNotesModal } from './notes/add-edit-notes/add-edit-notes.component';
import { NotesComponent } from './notes/notes.component';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { FormsModule } from '@angular/forms';
import { NgCircleProgressModule } from 'ng-circle-progress';
import { ModalModule, BsModalRef } from 'ngx-bootstrap/modal';
import { NKDatetimeModule } from '../components/ng2-datetime/ng2-datetime';
import { FroalaEditorModule, FroalaViewModule } from 'angular-froala-wysiwyg';
import { SharedModule } from '../shared/shared.module';
import { Utilities } from '../services/utilities';
import { HistoryModelComponent } from './history-model/history-model.component';
import { DropdownModule } from 'primeng/dropdown';
import { TableModule } from 'primeng/table';
import { UpdateModelComponent } from './updates-model/updates-model.component';
import { UpdateAvailableComponent } from './update-available/update-available.component';
import { AlertModule } from 'ngx-bootstrap/alert';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { ButtonsModule } from 'ngx-bootstrap/buttons';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { TranslateModule } from '@ngx-translate/core';
import { TableFilteringModule } from '../components/table-filtering/table-filtering.module';
import { HelpLinkModule } from '../components/help-link/help-link.module';
import { ModalsModule } from '../core/services/modals/modals.module';
import { _translateModule } from '../shared/pipes/Translate/_translate.module';

export const routes: Routes = [
  {
    path: '',
    component: DashboardComponent,
    pathMatch: 'full',
  }
];


@NgModule({
    imports: [
        CommonModule,
        RouterModule.forChild(routes),
        WidgetModule,
        UtilsModule,
        AlertModule.forRoot(),
        TooltipModule.forRoot(),
        ButtonsModule.forRoot(),
        BsDropdownModule.forRoot(),
        PaginationModule.forRoot(),
        ModalModule.forRoot(),
        NgxDatatableModule,
        FormsModule,
        NKDatetimeModule,
        FroalaEditorModule.forRoot(),
        FroalaViewModule.forRoot(),
        TableModule,
        SharedModule,
        DropdownModule,
        NgCircleProgressModule.forRoot({
            'radius': 25,
            'space': -5,
            'outerStrokeGradient': false,
            'outerStrokeWidth': 5,
            'outerStrokeColor': '#4882c2',
            'innerStrokeColor': '#e7e8ea',
            'innerStrokeWidth': 5,
            'animateTitle': false,
            'animationDuration': 300,
            'showSubtitle': false,
            'showUnits': false,
            'showBackground': false,
            'startFromZero': false
        }),
        TranslateModule.forChild(),
        TableFilteringModule,
        HelpLinkModule,
        ModalsModule,
        _translateModule
    ],
    declarations: [
        DashboardComponent,
        NotesComponent,
        AddEditNotesModal,
        HistoryModelComponent,
        UpdateModelComponent,
        UpdateAvailableComponent
    ],
    providers: [
        DashboardService,
        BsModalRef,
        Utilities,
        HistoryModelComponent,
    ],
    exports: [
        HistoryModelComponent,
        UpdateModelComponent
    ]
})
export class DashboardModule {
  static routes = routes;
}
