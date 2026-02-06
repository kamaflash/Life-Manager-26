import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-stats-panel',
  standalone: true,
  template: `
    <div class="stats-panel bg-white/5 rounded-lg p-4 shadow-sm">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div class="stat bg-white/3 rounded p-2 text-center">
          <div class="text-xs text-slate-400">Energy</div>
          <div class="font-semibold text-slate-100">{{ stats.energy }}</div>
        </div>
        <div class="stat bg-white/3 rounded p-2 text-center">
          <div class="text-xs text-slate-400">Stress</div>
          <div class="font-semibold text-slate-100">{{ stats.stress }}</div>
        </div>
        <div class="stat bg-white/3 rounded p-2 text-center">
          <div class="text-xs text-slate-400">Health</div>
          <div class="font-semibold text-slate-100">{{ stats.health }}</div>
        </div>
        <div class="stat bg-white/3 rounded p-2 text-center">
          <div class="text-xs text-slate-400">Finances</div>
          <div class="font-semibold text-slate-100">$ {{ stats.finances }}</div>
        </div>
      </div>
    </div>
  `,
})
export class StatsPanelComponent {
  @Input() stats: any = { energy: 0, stress: 0, health: 0, finances: 0 };
}
