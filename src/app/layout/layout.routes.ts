import { Routes, RouterModule } from '@angular/router';
import { LayoutComponent } from './layout.component';
import { KickoutError } from './kickouterror/kickouterror.component';
import { TranslationLoaderResolver } from '../core/helpers/translate.resolver';
import { AdminGuard } from '../guards/admin.guard';
import { SynopsisComponent } from '../view-points/synopsis/synopsis.component';
// noinspection TypeScriptValidateTypes
const routes: Routes = [
  {
    path: '', component: LayoutComponent, children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'error', component: KickoutError },
      { path: 'dashboard', loadChildren: () => import('../dashboard/dashboard.module').then(m => m.DashboardModule), resolve: { model: TranslationLoaderResolver } },
      { path: 'dashboards', loadChildren: () => import('../dashboard/dashboard.module').then(m => m.DashboardModule), resolve: { model: TranslationLoaderResolver } },
      { path: 'time-tracker', loadChildren: () => import('./../feature-modules/time-tracker/time-tracker.module').then(m => m.TimeTrackerModule), resolve: { model: TranslationLoaderResolver } },
      { path: 'my-portal', loadChildren: () => import('./../feature-modules/my-portal/my-portal.module').then(m => m.MyPortalModule), resolve: { model: TranslationLoaderResolver } },
      {
        path: 'reports',
        loadChildren: () => import('./../feature-modules/reporting/reporting.module').then(m => m.ReportingModule),
        resolve: { model: TranslationLoaderResolver }
      },
      { path: 'synopsis', component: SynopsisComponent, pathMatch: 'full', data: { title: 'Synopsis' } },
      { path: 'synopsis/:id', component: SynopsisComponent, pathMatch: 'full', data: { title: 'Synopsis' } },
     // PORTAL ROUTE
      { path: '', loadChildren: () => import('../portal/portal.module').then(m => m.PortalModule), resolve: { model: TranslationLoaderResolver } },
      { path: '', loadChildren: () => import('../view-points/view-points.module').then(m => m.ViewPointsModule), resolve: { model: TranslationLoaderResolver } },
      { path: 'support', loadChildren: () => import('../support/support.module').then(m => m.SupportModule), resolve: { model: TranslationLoaderResolver } },
    ]
  }
];

export const ROUTES = RouterModule.forChild(routes);
