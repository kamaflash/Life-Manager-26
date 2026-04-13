import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-skill-card',
  standalone: true,
  template: `
    <div class="skill-card bg-white/5 rounded-lg p-4 shadow-sm">
      <div class="flex items-center justify-between">
        <div>
          <div class="text-sm text-slate-300">{{ name }}</div>
          <div class="text-xs text-slate-400">
            Level {{ level }} • {{ xp }} XP
          </div>
        </div>
        <div class="text-sm font-medium text-slate-200">{{ progress }}%</div>
      </div>

      <div class="mt-3 bg-white/10 rounded h-2 overflow-hidden">
        <div
          class="h-2 bg-gradient-to-r from-brand-1 via-brand-2 to-brand-3"
          [style.width]="progress + '%'"
        />
      </div>
    </div>
  `,
})
export class SkillCardComponent {
  @Input() name = 'Skill';
  @Input() xp = 0;
  @Input() level = 1;
  @Input() progress = 0; // 0-100
}
