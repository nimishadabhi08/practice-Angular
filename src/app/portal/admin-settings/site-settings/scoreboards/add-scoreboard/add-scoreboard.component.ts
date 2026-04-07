import { Component, OnInit } from '@angular/core';
import { take } from 'rxjs/operators';
import { ScoreboardService } from '../../scoreboard/service/scoreboard.service';
import { ScoreboardPostModel } from '../models/scoreboard-add.model';

@Component({
  selector: 'app-add-scoreboard',
  templateUrl: './add-scoreboard.component.html',
  styleUrls: ['./add-scoreboard.component.css']
})
export class AddScoreboardComponent implements OnInit {
  name: string;
  description: string;
  
  constructor(private scoreboardService: ScoreboardService) { }

  ngOnInit(): void {
  }

  addScoreboard() {
    const data: ScoreboardPostModel = {
      Data: {
        ScoreboardID: '0',
        ScoreboardName: this.name,
        Description: this.description,
      }
    };

    this.scoreboardService.addEditScoreboard(data).pipe(
      take(1)
    ).subscribe((res) => {
      console.log(res);
    }, (err) => {
      console.log(err);
    });
  }

  saveScoreboardItem() {
    
  }

}