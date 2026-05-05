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
import { RelocationProgressComponent } from '../../shared/relocation-progress/relocation-progress.component';

const endpoint = environment.baseUrlSpring + 'characters/';
const url = environment.baseUrlSpring + 'systems/';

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
    RelocationProgressComponent,
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
})
export class ProfileComponent implements OnInit, OnChanges, OnDestroy {
  @Input() character!: Character;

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

  destino: string = 'Casa';
  origen: string = 'Casa';
  loadSendLocation: boolean = true;
  private isUpdating = false; // 🔥 Bandera para evitar bucle

  private destroy$ = new Subject<void>();

  constructor(
    private userService: UserService,
    private baseService: BaseService,
  ) {}

  ngOnInit(): void {
    if (!this.character) {
      this.loadCharacter();
    }

    if (this.userService.system) {
      this.origen = this.userService.system?.origen || 'Academia';
    }
  }

  ngOnChanges(): void {}

  setActiveTab(tabId: string): void {
    this.activeTab = tabId;
  }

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

  saveDestino(destino: string) {
    this.destino = destino;

    // 🔥 Actualizar inmediatamente sin esperar al cambio
    if (this.userService.system && this.userService.system.origen !== destino) {
      this.updateSystemOriginManual(destino);
    }
  }

  updateSystemOriginManual(destination: string): void {
    // 🔥 Evitar ejecución simultánea
    if (this.isUpdating) {
      return;
    }

    this.isUpdating = true;

    const currentSystem = this.userService.system;

    if (!currentSystem || !currentSystem.id) {
      console.error('❌ No se encontró el sistema o el ID');
      this.isUpdating = false;
      return;
    }

    const actualityAt = this.userService.system?.actualityAt || new Date();

    // 🔥 CORREGIDO: El PA debe ser el número, no el origen
    const urls = `${url}${currentSystem.id}/${currentSystem.pa}/${encodeURIComponent(destination)}`;


    this.baseService.putItem(urls, actualityAt).subscribe({
      next: (response: any) => {

        // Actualizar localmente
        const updatedSystem = { ...currentSystem, origen: destination };
        this.userService.system = updatedSystem;

        // Recargar datos
        this.userService.reloadData();

        setTimeout(() => {
          this.loadSendLocation = false;
          this.isUpdating = false; // 🔥 Liberar bandera
        }, 1000);
      },
      error: (error: any) => {
        console.error('❌ Error al actualizar sistema:', error);
        this.loadSendLocation = false;
        this.isUpdating = false; // 🔥 Liberar bandera en error también
      },
    });
  }
}
