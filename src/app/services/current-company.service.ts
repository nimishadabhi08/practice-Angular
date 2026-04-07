import { Injectable } from '@angular/core';
import { Observable, ReplaySubject } from 'rxjs';
import { CompanyDashboardService } from '../portal/company-dashboard/company-dashboard.service';
import { map } from 'rxjs/operators';
import { CurrentCompany } from '../shared/models/current-company.model';
import { ActivatedRoute } from '@angular/router';
import { GlobalConstants } from '../core/helpers/global-constants';
import { KEYS } from './keys';

@Injectable({
  providedIn: 'root'
})
export class CurrentCompanyService {
  private currentCompany: ReplaySubject<CurrentCompany> = new ReplaySubject(1);
  public currentCompany$: Observable<CurrentCompany>;

  constructor(
    private route: ActivatedRoute,
    private companyDashboardService: CompanyDashboardService
  ) {
    this.currentCompany$ = this.currentCompany.asObservable();
  }


  public removeCurrentCompany() {
    GlobalConstants.setCompany("", "");

    this.currentCompany.next(null);
  }

  public setCompany(id: string, res, source: string = 'unknown') {
    let subjectModel = {
      clientId: id,
      companyName: res.clientname,
      source,
    };

    GlobalConstants.setCompany(id, subjectModel.companyName);
    this.currentCompany.next(subjectModel);
  }

  public setCurrentCompany(id: string, name?: string, source: string = 'unknown'): Observable<any> {

    let subjectModel;

    if (id === GlobalConstants.clientId) {
      name = GlobalConstants.companyName;
    };

    if (name) {
      subjectModel = {
        clientId: id.toString(),
        companyName: name,
        source,
      };
      
      GlobalConstants.setCompany(id.toString(), subjectModel.companyName);
      const subjectObservable = new Observable(observer => {
        setTimeout(() => {
          observer.next(subjectModel);
        }, 10);
      });

      this.currentCompany.next(subjectModel);

      return subjectObservable;
    } else {
      if (id == "0") {

        subjectModel = {
          clientId: "",
          companyName: "",
          source,
        };

        GlobalConstants.setCompany("", subjectModel.companyName);

        const subjectObservable = new Observable(observer => {
          setTimeout(() => {
            observer.next(subjectModel);
          }, 10);
        });

        this.currentCompany.next(subjectModel);

        return subjectObservable;
      }
      else {
        return this.companyDashboardService.getCompany(id, false).pipe(map(res => {
          subjectModel = {
            clientId: id,
            companyName: res.clientname,
            source,
          };

          GlobalConstants.setCompany(id, subjectModel.companyName);

          this.currentCompany.next(subjectModel);

          return subjectModel;
        }));
      }
    }
  }

  public getCurrentCompany(): Observable<any> {

    let subjectModel = {
      clientId: GlobalConstants.clientId,
      companyName: GlobalConstants.companyName,
      source: 'unknown',
    };

    const subjectObservable = new Observable(observer => {
      setTimeout(() => {
        observer.next(subjectModel);
      }, 10);
    });

    return subjectObservable;
  }

  public clearCurrentCompany() {
    this.currentCompany.next(null);
    localStorage.removeItem('clientId');
    localStorage.removeItem('company');
    localStorage.removeItem('prevClientID');
    localStorage.removeItem(KEYS.CURRENT_COMPANY);
    this.removeCurrentCompany();
  }
}
