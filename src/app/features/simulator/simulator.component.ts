import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SAMPLE_CHAR_ALEX } from '../../models/data/sample-characters';
import { ACTIONS } from '../../models/services/skill.service';
import {
  performAction,
  advanceTime,
} from '../../models/services/simulator.service';

@Component({
  selector: 'app-simulator',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="padding:1rem">
      <h2>Simulator</h2>
      <pre>{{ charDisplay }}</pre>
      <div style="display:flex;gap:8px;margin-top:8px">
        <button (click)="doStudy()">Study (4h)</button>
        <button (click)="doNetwork()">Networking</button>
        <button (click)="doOvertime()">Work Overtime</button>
        <button (click)="doCook()">Cook Meal</button>
        <button (click)="advanceDays(1)">Advance 1 day</button>
      </div>
    </div>
  `,
})
export class SimulatorComponent {
  char = JSON.parse(JSON.stringify(SAMPLE_CHAR_ALEX));

  get charDisplay() {
    return `Stats:\n${JSON.stringify(this.char.stats, null, 2)}\nSkills:\n${JSON.stringify(this.char.skills, null, 2)}`;
  }

  doStudy() {
    performAction(this.char, ACTIONS.studyCourse('programming', 4));
  }
  doNetwork() {
    performAction(this.char, ACTIONS.attendNetworking(3));
  }
  doOvertime() {
    performAction(this.char, ACTIONS.workOvertime(5));
  }
  doCook() {
    performAction(this.char, ACTIONS.cookMeal(2));
  }
  advanceDays(days = 1) {
    advanceTime(this.char, days);
  }
}
