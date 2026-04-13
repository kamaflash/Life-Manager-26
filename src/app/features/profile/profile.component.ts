import { CommonModule } from '@angular/common';
import { Component, Input, OnInit, OnChanges, OnDestroy } from '@angular/core';
import { UserService } from '../../models/services/users/users.service';
import { Character } from '../../core/interfaces';
import { BaseService } from '../../models/services/base/base-service.service';
import { Subject, takeUntil } from 'rxjs';
import { environment } from '../../../enviroments/environment';
import { FinancesPageComponent } from './eyelashes/finances-page/finances-page.component';
import { SummaryPageComponent } from './eyelashes/summary-page/summary-page.component';
import { StatusPageComponent } from './eyelashes/status-page/status-page.component';
import { SkillsPageComponent } from './eyelashes/skills-page/skills-page.component';
import { EducationPageComponent } from './eyelashes/education-page/education-page.component';
import { WorkPageComponent } from './eyelashes/work-page/work-page.component';
import { InventoryPageComponent } from './eyelashes/inventary-page/inventary-page.component';
import { TranslatePipe } from '../../core/pipes/translate.pipe';

const endpoint = environment.baseUrlSpring + 'characters/';

@Component({
  selector: 'app-profile',
  imports: [
    CommonModule,
    FinancesPageComponent,
    SummaryPageComponent,
    StatusPageComponent,
    SkillsPageComponent,
    EducationPageComponent,
    WorkPageComponent,
    InventoryPageComponent,
    TranslatePipe,
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
})
export class ProfileComponent implements OnInit, OnChanges, OnDestroy {
  @Input() character!: Character;

  // Sistema de pestañas
  activeTab = 'summary';
  tabs = [
    { id: 'summary', label: 'profile.tabs.summary', icon: 'dashboard' },
    { id: 'status', label: 'profile.tabs.status', icon: 'dashboard' },
    { id: 'skills', label: 'profile.tabs.skills', icon: 'psychology' },
    { id: 'finances', label: 'profile.tabs.finances', icon: 'account_balance' },
    { id: 'inventory', label: 'profile.tabs.inventory', icon: 'inventory' },

    { id: 'education', label: 'profile.tabs.education', icon: 'school' },
    { id: 'work', label: 'profile.tabs.work', icon: 'work' },
    {
      id: 'relationships',
      label: 'profile.tabs.relationships',
      icon: 'people',
      disabled: true,
    },
    {
      id: 'family',
      label: 'profile.tabs.family',
      icon: 'family_restroom',
      disabled: true,
    },
  ];

  private destroy$ = new Subject<void>();

  constructor(
    private userService: UserService,
    private baseService: BaseService,
  ) {}

  ngOnInit(): void {
    if (!this.character) {
      this.loadCharacter();
    }
  }

  ngOnChanges(): void {
    // No se requiere lógica adicional por ahora
  }

  setActiveTab(tabId: string): void {
    this.activeTab = tabId;
  }

  // ============= MÉTODOS DE UTILIDAD =============

  formatDate(dateString?: string): string {
    if (!dateString) return '—';

    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  }

  getActiveTabLabel(): string {
    const tab = this.tabs.find((t) => t.id === this.activeTab);
    return tab ? tab.label : '';
  }

  // ============= CARGA DE DATOS =============

  loadCharacter(): void {
    this.userService.userChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((user: any) => {
        this.character = user?.persons || null;
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Los métodos de edición, finanzas y otros helpers han sido eliminados por no ser utilizados en el template actual.
}
