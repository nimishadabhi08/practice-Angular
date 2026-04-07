import { NgModule } from '@angular/core';
import { ROUTES } from './time-tracker-routes';
import { IssuesComponent } from './pages/time-tracker/children/issues/issues.component';
import { OpenIssuesComponent } from './blocks/issues/open-issues/open-issues.component';
import { ClosedIssuesComponent } from './blocks/issues/closed-issues/closed-issues.component';
import { IssueFormComponent } from './blocks/issues/issue-form/issue-form.component';
import { TimeTrackerComponent } from './pages/time-tracker/time-tracker.component';
import { ReportsComponent } from './pages/time-tracker/children/reports/reports.component';
import { TimeTotalsComponent } from './blocks/time/time-totals/time-totals.component';
import { TimeHistoryComponent } from './blocks/time/time-history/time-history.component';
import { WorkHistoryComponent } from './blocks/work-history/work-history.component';
import { TimeTrakerTabsComponent } from './blocks/time-traker-tabs/time-traker-tabs.component';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { TrackerFiltersBarComponent } from './blocks/tracker-filters-bar/tracker-filters-bar.component';
import { NKDatetimeModule } from '../../components/ng2-datetime/ng2-datetime';
import { TextAreaEditComponent } from './components/text-area-edit/text-area-edit.component';
import { TimeHistoryEditComponent } from './components/time-history-edit/time-history-edit.component';
import { SharedModule } from './../../shared/shared.module';
import { TimepickerModule } from 'ngx-bootstrap/timepicker';
import { TranslateModule } from '@ngx-translate/core';
import { SelectModule } from '../../components/ng-select/ng-select.module';
import { _translateModule } from '../../shared/pipes/Translate/_translate.module';

@NgModule({
  declarations: [
    IssuesComponent,
    OpenIssuesComponent, 
    ClosedIssuesComponent, 
    TimeTrackerComponent,
    IssueFormComponent,
    ReportsComponent,
    TimeTotalsComponent,
    TimeHistoryComponent,
    WorkHistoryComponent,
    TimeTrakerTabsComponent,
    TrackerFiltersBarComponent,
    TextAreaEditComponent,
    TimeHistoryEditComponent,
  ],
  imports: [
    ROUTES,
    CommonModule,
    SelectModule,
    TableModule,
    NKDatetimeModule,
    SharedModule,
    TimepickerModule.forRoot(),
    TranslateModule.forChild(),
    _translateModule
  ]
})
export class TimeTrackerModule { }
