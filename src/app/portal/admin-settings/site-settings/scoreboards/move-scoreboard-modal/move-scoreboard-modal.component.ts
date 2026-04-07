import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { concat, forkJoin, of } from 'rxjs';
import { filter, finalize, map, mergeMap, switchMap, take, tap } from 'rxjs/operators';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { ScoreboardService } from '../../scoreboard/service/scoreboard.service';
import { ScoreboardItem } from '../models/scoreboard-response.model';

@Component({
  selector: 'app-move-scoreboard-modal',
  templateUrl: './move-scoreboard-modal.component.html',
  styleUrls: ['./move-scoreboard-modal.component.scss']
})
export class MoveScoreboardModalComponent implements OnInit {
  @ViewChild('moveScoreboardModal', { static: true }) public modal: ModalDirective;
  @Output() onSaved = new EventEmitter<any>();
  loading = false;
  scoreboardModel: ScoreboardItem;
  scoreboardOptions: any[];
  selectedScoreboard: any;
  
  constructor(
    private service: ScoreboardService,
    private loader: LoaderService,
  ) { }

  ngOnInit() {
    
  }

  show(scoreboardModel: ScoreboardItem, allScoreboards: ScoreboardItem[]) {
    this.scoreboardModel = scoreboardModel;
    this.scoreboardOptions = allScoreboards
      .filter(s => s.ScoreboardID !== scoreboardModel.ScoreboardID)
      .map(s => ({
        label: s.ScoreboardName,
        value: s.ScoreboardID,
      })
    );

    this.scoreboardOptions.unshift({
      label: 'Unassign Companies',
      value: 0,
    });
    this.selectedScoreboard = 0;
    this.modal.show();
  }

  onSubmit() {
    // Edit companies related to this scoreboard
    this.loader.show();
    const data = {
      "Data": {
        "ScoreboardID": this.scoreboardModel.ScoreboardID,
        "SelectedScoreboardID": this.selectedScoreboard
      }
    }
    this.service.saveCompany(data).subscribe((response) => {
      if (response && response.Status)
        this.onSaved.emit(this.scoreboardModel.ScoreboardID);
      else
        this.onSaved.emit(null);

      this.modal.hide();
      this.loader.hide();
    }, (err) => {
      this.onSaved.emit(null);
      console.error(err);
    });

    //this.service.getAssignedScoreboards().pipe(
    //  take(1),
    //  map(scoreboards => scoreboards.filter(s => s.scoreboardid === this.scoreboardModel.ScoreboardID)),
    //  mergeMap(scoreboards => {
    //    console.log(scoreboards);
    //    let obs = scoreboards.map(s => {
    //      const body: any = new URLSearchParams();
    //      body.set('ScoreboardID', this.selectedScoreboard);
    //      return this.service.saveCompany(s.companyid, body);
    //    })
    //    return forkJoin(obs);
    //  }),
    //  finalize(() => this.loader.hide()),
    //).subscribe(() => {
    //  this.onSaved.emit(this.scoreboardModel);
    //},
    //(err) => {
    //  this.onSaved.emit(null);
    //  console.error(err);
    //});
  }

  close() {
    this.modal.hide();
  }
}
