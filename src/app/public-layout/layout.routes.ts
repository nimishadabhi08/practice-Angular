import { Routes, RouterModule } from '@angular/router';
import { LayoutComponent } from './layout.component';
import { TranslationLoaderResolver } from '../core/helpers/translate.resolver';
import { KickoutError } from './kickouterror/kickouterror.component';


const routes: Routes = [
  {
    path: '', component: LayoutComponent, children: [
      { path: 'error', component: KickoutError },
      { path: '', loadChildren: () => import('../public/public.module').then(m => m.PublicModule), resolve: { model: TranslationLoaderResolver } },
    ]
  }
];

export const ROUTES = RouterModule.forChild(routes);
