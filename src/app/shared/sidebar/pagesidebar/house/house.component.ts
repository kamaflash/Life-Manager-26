import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../../../core/pipes';
import { UserService } from '../../../../models/services/users/users.service';
import { ActivatedRoute, Router } from '@angular/router';
import { RelocationProgressComponent } from '../../../relocation-progress/relocation-progress.component';
import { Subject, takeUntil } from 'rxjs';
import { BaseService } from '../../../../models/services/base/base-service.service';
import { environment } from '../../../../../enviroments/environment';

// Importar componentes de las estancias
import { InventoryPageComponent } from "../../../../features/profile/eyelashes/inventary-page/inventary-page.component";

const endpoint = environment.baseUrlSpring + 'systems';

interface Tab {
  id: string;
  label: string;
  icon: string;
  disabled: boolean;
  requiredLevel?: number;
  component?: any;
}

@Component({
  selector: 'app-house',
  standalone: true,
  imports: [
    CommonModule,
    TranslatePipe,
    RelocationProgressComponent,
    InventoryPageComponent
],
  template: `
    <!-- Componente de reubicación -->
    <app-relocation-progress
      *ngIf="loadSendLocation"
      [origin]="origen"
      [destination]="destino"
      (destino)="saveDestino($event)">
    </app-relocation-progress>

    <!-- Contenido principal de la casa -->
    <div class="min-h-screen theme-bg p-4 md:p-6" *ngIf="!loadSendLocation">
      <!-- Header -->
      <div class="mb-8">
        <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h3 class="font-bold theme-text mb-2 flex items-center gap-2">
              <span class="material-icons">home</span>
              {{ propertyName | translate }}
              <span class="text-sm theme-muted font-normal">({{ propertySubtitle }})</span>
            </h3>
            <p class="theme-muted">{{ 'profile.house.subtitle' | translate }}</p>
          </div>
          <div class="flex items-center gap-3">
            <div class="theme-panel rounded-xl px-4 py-2 text-center">
              <p class="text-xs theme-muted">{{ 'profile.house.maintenance' | translate }}</p>
            <p class="text-lg font-bold theme-text">{{ tipeProperty }}</p>
            </div>
            <div class="theme-panel rounded-xl px-4 py-2 text-center">
              <p class="text-xs theme-muted">{{ 'profile.house.value' | translate }}</p>
            <p class="text-lg font-bold theme-text">{{ propertyValue | currency: 'EUR' : 'symbol' : '1.0-0' }}</p>
            </div>
          </div>
        </div>


      </div>

      <!-- Navegación por pestañas de estancias -->
      <div class="mb-6">
        <div class="flex flex-wrap gap-1 border-b theme-border">
          <button
            *ngFor="let tab of tabs"
            class="px-4 py-3 flex items-center gap-2 transition-all relative"
            [class.opacity-50]="tab.disabled"
            [class]="
              activeTab === tab.id
                ? 'theme-text border-b-2 border-theme-accent'
                : 'theme-text-subtle border-b-2 border-theme-daccent'
            "
            (click)="!tab.disabled && setActiveTab(tab.id)"
          >
            <span class="material-icons">{{ tab.icon }}</span>
            <span class="">{{ tab.label | translate }}</span>
            <span *ngIf="tab.disabled" class="material-icons text-xs ml-1 opacity-70">lock</span>
            <span *ngIf="tab.requiredLevel && houseLevel < tab.requiredLevel" class="text-xs theme-muted ml-1">
              (Nv.{{ tab.requiredLevel }})
            </span>
          </button>
        </div>
      </div>

      <!-- Contenido de pestañas - SWITCH PRINCIPAL -->
      <div [ngSwitch]="activeTab">

        <!-- SALÓN -->
        <div *ngSwitchCase="'living'">


    <app-inventory-page [characterId]="character.id"></app-inventory-page>
</div>

        <!-- COCINA -->
        <div *ngSwitchCase="'kitchen'">
          <app-inventory-page
          [characterId]="this.character.id"
          [excludedCategories]="excludedCategories"
        ></app-inventory-page>
        </div>

        <!-- DORMITORIO -->
        <div *ngSwitchCase="'bedroom'">
          <app-inventory-page
          [characterId]="this.character.id"
        ></app-inventory-page>
        </div>

        <!-- ESTUDIO -->
        <div *ngSwitchCase="'study'">
          <app-inventory-page
          [characterId]="this.character.id"
        ></app-inventory-page>
        </div>

        <!-- JARDÍN -->
        <div *ngSwitchCase="'garden'">
          <app-inventory-page
          [characterId]="this.character.id"
        ></app-inventory-page>
        </div>

        <!-- BAÑO -->
        <div *ngSwitchCase="'bathroom'">
          <app-inventory-page
          [characterId]="this.character.id"
        ></app-inventory-page>
        </div>

        <!-- GARAJE -->
        <div *ngSwitchCase="'garage'">
          <app-inventory-page
          [characterId]="this.character.id"
        ></app-inventory-page>
        </div>

        <!-- SÓTANO -->
        <div *ngSwitchCase="'basement'">
          <app-inventory-page
          [characterId]="this.character.id"
        ></app-inventory-page>
        </div>

        <!-- Default: estancia no encontrada -->
        <div *ngSwitchDefault class="theme-card rounded-2xl p-6 text-center py-12">
          <span class="material-icons text-5xl theme-text-subtle mb-4">house</span>
          <h3 class="text-xl font-bold theme-text mb-2">
            {{ 'profile.house.roomNotFound' | translate }}
          </h3>
          <p class="theme-muted">{{ 'profile.house.selectRoom' | translate }}</p>
        </div>
      </div>

      <!-- Pie de página -->
      <div class="theme-border border-t mt-8 pt-6">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="text-center">
            <div class="theme-muted text-xs mb-2">{{ 'profile.house.propertyType' | translate }}</div>
            <div class="theme-text font-medium">{{ propertyType | translate }}</div>
          </div>
          <div class="text-center">
            <div class="theme-muted text-xs mb-2">{{ 'profile.house.roomsUnlocked' | translate }}</div>
            <div class="theme-text font-medium">{{ unlockedRooms }} / {{ totalRooms }}</div>
          </div>
          <div class="text-center">
            <div class="theme-muted text-xs mb-2">{{ 'profile.house.nextLevel' | translate }}</div>
            <div class="theme-text font-medium">{{ getNextLevelProgress() }}%</div>
            <div class="w-full bg-theme-border rounded-full h-1 mt-1">
              <div class="bg-theme-accent rounded-full h-1" [style.width.%]="getNextLevelProgress()"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de resultado de acción -->
    <div *ngIf="showResultModal" class="modal-overlay" (click)="closeResultModal()">
      <div class="modal-container modal-theme" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <div class="date-header">
            <div class="date-icon" [style.backgroundColor]="'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'">
              <span class="material-icons">{{ actionResult?.icon || 'check_circle' }}</span>
            </div>
            <div class="date-info">
              <h2 class="date-title">{{ actionResult?.title | translate }}</h2>
              <p class="date-subtitle">{{ actionResult?.message | translate }}</p>
            </div>
          </div>
          <button class="close-button" (click)="closeResultModal()">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body p-6">
          <div *ngIf="actionResult?.effects?.length" class="space-y-2">
            <div *ngFor="let effect of actionResult.effects" class="flex items-center gap-2 theme-panel rounded-lg p-2">
              <span class="material-icons text-sm" [class.text-green-500]="effect.positive" [class.text-red-500]="!effect.positive">
                {{ effect.positive ? 'trending_up' : 'trending_down' }}
              </span>
              <span class="text-sm theme-text">{{ effect.text | translate }}</span>
            </div>
          </div>
        </div>
        <div class="action-buttons p-4 border-t theme-border">
          <button class="btn-primary w-full" (click)="closeResultModal()">
            <span class="material-icons">check</span>
            {{ 'common.accept' | translate }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }
    .modal-container {
      background: var(--card-bg);
      border-radius: 1rem;
      max-width: 500px;
      width: 90%;
      max-height: 90vh;
      overflow-y: auto;
    }
  `]
})
export class HouseComponent implements OnInit, OnDestroy {
  // Propiedades de la casa
  propertyName: string = 'profile.house.house';
  propertySubtitle: string = 'Mi Casa';
  propertyType: string = 'profile.house.house';
  houseLevel: number = 1;
  unlockedRooms: number = 0;
  totalRooms: number = 8;
  comfort: number = 65;
  security: number = 70;
  maintenance: number = 80;
  propertyValue: number = 120000;
  character: any;
  tipeProperty: string = 'house';
  // Pestañas de estancias
  tabss: Tab[] = [
    { id: 'living', label: 'profile.house.rooms.living', icon: 'living_room', disabled: false, requiredLevel: 1 },
    { id: 'kitchen', label: 'profile.house.rooms.kitchen', icon: 'kitchen', disabled: false, requiredLevel: 1 },
    { id: 'bedroom', label: 'profile.house.rooms.bedroom', icon: 'bed', disabled: false, requiredLevel: 1 },
    { id: 'bathroom', label: 'profile.house.rooms.bathroom', icon: 'bathtub', disabled: true, requiredLevel: 2 },
    { id: 'study', label: 'profile.house.rooms.study', icon: 'computer', disabled: true, requiredLevel: 3 },
    { id: 'garden', label: 'profile.house.rooms.garden', icon: 'yard', disabled: true, requiredLevel: 4 },
    { id: 'garage', label: 'profile.house.rooms.garage', icon: 'garage', disabled: true, requiredLevel: 5 },
    { id: 'basement', label: 'profile.house.rooms.basement', icon: 'basement', disabled: true, requiredLevel: 6 }
  ];
tabs: Tab[] =[];
  activeTab: string = 'living';

  // Estados
  showResultModal: boolean = false;
  actionResult: any = null;
  loadSendLocation: boolean = false;
  destino: string = 'Casa';
  origen: string = 'Casa';

  private destroy$ = new Subject<void>();
  excludedCategories = ["TRANSPORTE"];
  constructor(
    private userService: UserService,
    private route: ActivatedRoute,
    private router: Router,
    private baseService: BaseService,
  ) {}

  ngOnInit(): void {
    this.character = this.userService.user?.persons;

    // Cargar datos de la casa
    this.loadHouseData();

    // Configurar origen
    if (this.userService.system) {
      this.origen = this.userService.system?.origen || 'Casa';
    }

    // Suscribirse a cambios del sistema
    this.userService.systemChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((system) => {
        if (system && system.origen !== this.destino) {
          this.updateSystemOriginManual(this.destino);
        }
      });

    // Suscribirse a cambios del usuario
    this.userService.userChange
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.character = this.userService.user?.persons;
        this.loadHouseData();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadHouseData(): void {
    // Verificar el tipo de propiedad basado en el inventario
    const inventory = this.character?.inventory || [];

    // Buscar si tiene apartamento (producto ID 27 o 28)
    const hasApartment = inventory.some((item: any) =>
      item.product?.id === 27 || item.product?.id === 28
    );
    const apartmentProduct = inventory.find((item: any) =>
  (item.product?.id >= 25 && item.product?.id <= 28) || (item.product?.id >= 73 && item.product?.id <= 96)
);
    if(apartmentProduct && apartmentProduct.product.usageType === "SUBSCRIPTION") {
this.tipeProperty = 'Alquiler';
    }
    if (hasApartment) {
      this.propertyName = 'profile.house.apartment';
      this.propertySubtitle = 'Mi Habitación';
      this.propertyType = 'profile.house.apartment';
      this.houseLevel = 1;
      this.unlockedRooms = 3;
      this.totalRooms = 4;
      this.comfort = 50;
      this.security = 60;
      this.maintenance = 70;
      this.propertyValue = apartmentProduct.product.price || 80000;
      this.tabs = this.tabss.filter(tab => tab.id === 'bedroom');

      // Actualizar pestañas desbloqueadas para apartamento
      this.updateUnlockedTabsForApartment();
    } else {
      this.propertyName = 'profile.house.house';
      this.propertySubtitle = 'Mi Casa';
      this.propertyType = 'profile.house.house';
      this.houseLevel = 3;
      this.unlockedRooms = 5;
      this.totalRooms = 8;
      this.comfort = 70;
      this.security = 80;
      this.maintenance = 90;
      this.propertyValue = 150000;
this.tabs = this.tabss;
      // Actualizar pestañas desbloqueadas según nivel de casa
      this.updateUnlockedTabsByLevel();
    }
  }

  updateUnlockedTabsForApartment(): void {
    this.tabs = this.tabs.map(tab => {
      if (tab.id === 'living' || tab.id === 'kitchen' || tab.id === 'bedroom') {
        return { ...tab, disabled: false };
      }
      return { ...tab, disabled: true };
    });
    this.activeTab = 'living';
  }

  updateUnlockedTabsByLevel(): void {
    this.tabs = this.tabs.map(tab => {
      if (tab.requiredLevel && this.houseLevel >= tab.requiredLevel) {
        return { ...tab, disabled: false };
      }
      if (!tab.requiredLevel) {
        return { ...tab, disabled: false };
      }
      return { ...tab, disabled: true };
    });
  }

  setActiveTab(tabId: string): void {
    this.activeTab = tabId;
    console.log('Cambiando a pestaña:', tabId);
  }

  getActiveTabLabel(): string {
    const tab = this.tabs.find(t => t.id === this.activeTab);
    return tab ? tab.label : '';
  }

  getNextLevelProgress(): number {
    // Calcular progreso para siguiente nivel de casa
    // Esto debería venir del backend
    return 65;
  }

  onActionPerformed(event: any): void {
    console.log('Acción realizada:', event);

    this.actionResult = {
      title: event.actionName,
      message: event.message,
      icon: event.icon || 'check_circle',
      effects: event.effects || []
    };
    this.showResultModal = true;

    // Recargar datos
    this.userService.reloadData();
    this.loadHouseData();
  }

  saveDestino(destino: string): void {
    this.destino = destino;
    this.loadSendLocation = false;
    console.log('Destino guardado:', destino);
  }

  updateSystemOriginManual(destination: string): void {
    const currentSystem = this.userService.system;
    if (!currentSystem || !currentSystem.id) return;

    const actualityAt = this.userService.system?.actualityAt || new Date();
    const url = `${endpoint}/${currentSystem.id}/${currentSystem.pa}/${encodeURIComponent(destination)}`;

    this.baseService.putItem(url, actualityAt).subscribe({
      next: (response: any) => {
        console.log('✅ Sistema actualizado:', response);
        this.userService.reloadData();
      },
      error: (error: any) => {
        console.error('❌ Error:', error);
      },
    });
  }

  closeResultModal(): void {
    this.showResultModal = false;
    this.actionResult = null;
  }
}
