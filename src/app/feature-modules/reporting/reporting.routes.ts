import { Routes, RouterModule } from '@angular/router';
import { AddReportComponent } from './containers/add-report/add-report.component';
import { AdvancedSearchComponent } from './containers/advanced-search/advanced-search.component';
import { GenerateReportComponent } from './containers/generate-report/generate-report.component';

const routes: Routes = [
   { path: '', redirectTo: 'advanced-search', pathMatch: 'full' },
   { path: 'advanced-search', component: AdvancedSearchComponent, pathMatch: 'full', data: { title: 'Advanced Search' } },
   { path: 'add-report', component: AddReportComponent, pathMatch: 'full', data: { title: 'Add Report' } },
   { path: 'generate-report/:id', component: GenerateReportComponent, pathMatch: 'full', data: { title: 'Generate Report' } },
];

export const ROUTES_REPORTING = RouterModule.forChild(routes);