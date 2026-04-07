import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TimeUtilsService {

  constructor() { }

  durationDiffrenceInMinutes(startTime: string, endTime: string) {
    const st = new Date(startTime);
    const ed = new Date(endTime);

    const duration = Math.ceil(((ed.getTime() - st.getTime()) / 1000) / 60);

    return duration > 0 ? duration : 0;
  }

}
