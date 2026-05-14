import {
  Component,
  Input,
  Output,
  EventEmitter,
  HostListener,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '../../../../core/pipes/translate.pipe';
import { SnackbarComponent } from '../../../../shared/snackbar/snackbar.component';

@Component({
  selector: 'app-info-product',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe, SnackbarComponent],
  template: `
    <div class="min-h-screen p-4 animate-fade-in">
      <div *ngIf="product" class="max-w-6xl mx-auto">
        <!-- Header con información básica (sin imagen) -->
        <div class="theme-card rounded-xl p-5 mb-4 animate-fade-in">
          <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
            <div>
              <div class="flex items-center gap-2 flex-wrap mb-1">
                <span class="rounded-full px-3 py-1 text-xs font-medium shadow-lg" [ngClass]="getRarityClass(product.rarity)">
                  {{ getRarityLabel(product.rarity) }}
                </span>
                <span class="rounded-full px-3 py-1 text-xs font-medium shadow-lg" [ngClass]="product.active ? 'theme-status-good' : 'theme-status-bad'">
                  <span class="material-icons text-xs align-text-bottom mr-0.5">
                    {{ product.active ? 'check_circle' : 'cancel' }}
                  </span>
                  {{ product.active ? 'Activo' : 'Inactivo' }}
                </span>
                <span *ngIf="isOwned && quantity > 1" class="rounded-full px-3 py-1 text-xs font-medium theme-status-info">
                  <span class="material-icons text-xs align-text-bottom mr-0.5">inventory</span>
                  x{{ quantity }}
                </span>
              </div>
              <h2 class="text-2xl font-bold theme-text mb-1">
                {{ product.name }}
              </h2>
              <div class="flex flex-wrap items-center gap-2">
                <span class="theme-tag-info rounded-full px-2 py-0.5 text-xs font-medium">
                  {{ getCategoryLabel(product.category) }}
                </span>
                <span class="rounded-full px-2 py-0.5 text-xs font-medium" [ngClass]="getUsageTypeClass(product.usageType)">
                  <span class="material-icons text-xs align-text-bottom mr-0.5">
                    {{ getUsageTypeIcon(product.usageType) }}
                  </span>
                  {{ getUsageTypeLabel(product.usageType) }}
                </span>
                <span *ngIf="isOwned" class="rounded-full px-2 py-0.5 text-xs font-medium theme-status-info">
                  <span class="material-icons text-xs align-text-bottom mr-0.5">check</span>
                  En tu inventario
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Grid principal -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <!-- Columna izquierda: Información detallada (8/12) -->
          <div class="lg:col-span-8 space-y-4">
            <!-- Descripción -->
            <div class="theme-card rounded-xl p-4 animate-fade-in-up">
              <div class="flex items-center gap-2 mb-3">
                <span class="material-icons text-sm">description</span>
                <h4 class="font-semibold theme-text text-sm">Descripción</h4>
              </div>
              <p class="text-sm theme-muted leading-relaxed">
                {{ product.description || 'Este producto no tiene descripción.' }}
              </p>
            </div>

            <!-- MÉTRICAS CLAVE -->
            <div class="theme-card rounded-xl p-4 animate-fade-in-up">
              <div class="flex items-center gap-2 mb-3">
                <span class="material-icons text-sm">analytics</span>
                <h4 class="font-semibold theme-text text-sm">Métricas clave</h4>
              </div>
              <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div class="theme-panel rounded-lg p-3 text-center">
                  <div class="text-[10px] theme-muted uppercase">Precio</div>
                  <div class="text-lg font-bold theme-status-good-text">
                    {{ formatCurrency(product.finalPrice || product.price) }}
                  </div>
                  <div *ngIf="product.discountPrice" class="text-[10px] line-through theme-muted">
                    {{ formatCurrency(product.price) }}
                  </div>
                </div>
                <div class="theme-panel rounded-lg p-3 text-center">
                  <div class="text-[10px] theme-muted uppercase">PA</div>
                  <div class="text-lg font-bold theme-accent-text">
                    {{ product.pa || 0 }}
                  </div>
                </div>
                <div class="theme-panel rounded-lg p-3 text-center">
                  <div class="text-[10px] theme-muted uppercase">Enfriamiento</div>
                  <div class="text-lg font-bold theme-accent-text">
                    {{ product.cooldownHours || 0 }}h
                  </div>
                </div>
                <div class="theme-panel rounded-lg p-3 text-center">
                  <div class="text-[10px] theme-muted uppercase">Nivel req.</div>
                  <div class="text-lg font-bold theme-accent-text">
                    {{ product.requiredLevel || 1 }}
                  </div>
                </div>
              </div>
            </div>

            <!-- EFECTOS INSTANTÁNEOS -->
            <div class="theme-card rounded-xl p-4 animate-fade-in-up">
              <div class="flex items-center gap-2 mb-3">
                <span class="material-icons text-sm">bolt</span>
                <h4 class="font-semibold theme-text text-sm">Efectos al usar</h4>
              </div>
              <div class="space-y-2">
                <div *ngFor="let effect of getInstantEffects()" class="theme-panel rounded-lg p-3 flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <span class="w-8 h-8 rounded-full theme-tag-info flex items-center justify-center">
                      <span class="material-icons text-sm">{{ getEffectIcon(effect.type) }}</span>
                    </span>
                    <span class="text-sm font-medium theme-text">{{ getEffectLabel(effect.type) }}</span>
                  </div>
                  <span class="text-sm font-semibold" [ngClass]="getEffectValue(effect) >= 0 ? 'theme-status-good-text' : 'theme-status-bad-text'">
                    {{ getEffectValue(effect) > 0 ? '+' : '' }}{{ getEffectValue(effect) }}{{ effect.isPercentage ? '%' : '' }}
                  </span>
                </div>
                <div *ngIf="!hasInstantEffects()" class="theme-panel rounded-lg p-4 text-center">
                  <p class="text-sm theme-muted">No tiene efectos instantáneos.</p>
                </div>
              </div>
            </div>

            <!-- EFECTOS PASIVOS -->
            <div *ngIf="hasPassiveEffects()" class="theme-card rounded-xl p-4 animate-fade-in-up">
              <div class="flex items-center gap-2 mb-3">
                <span class="material-icons text-sm">schedule</span>
                <h4 class="font-semibold theme-text text-sm">Efectos pasivos</h4>
              </div>
              <div class="space-y-2">
                <div *ngFor="let effect of getPassiveEffects()" class="theme-panel rounded-lg p-3">
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-3 min-w-0 flex-1">
                      <span class="w-8 h-8 rounded-full theme-tag-warning flex items-center justify-center flex-shrink-0">
                        <span class="material-icons text-sm">{{ getPassiveEffectIcon(effect.stat) }}</span>
                      </span>
                      <div class="min-w-0">
                        <span class="text-sm font-medium theme-text block truncate">{{ getPassiveEffectLabel(effect.stat) }}</span>
                        <span class="text-xs theme-muted">{{ getPassiveTriggerLabel(effect.trigger) }}</span>
                      </div>
                    </div>
                    <span class="text-sm font-semibold flex-shrink-0" [ngClass]="getPassiveEffectValue(effect) >= 0 ? 'theme-status-good-text' : 'theme-status-bad-text'">
                      {{ getPassiveEffectValue(effect) > 0 ? '+' : '' }}{{ getPassiveEffectValue(effect) }}{{ effect.isPercentage ? '%' : '' }}
                    </span>
                  </div>
                  <div *ngIf="effect.chancePercentage && effect.chancePercentage < 100" class="mt-2 text-xs theme-muted">
                    {{ effect.chancePercentage }}% de probabilidad
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Columna derecha: IMAGEN + ACCIONES (4/12) -->
          <div class="lg:col-span-4 space-y-4">
            <!-- Tarjeta de imagen -->
            <div class="theme-card rounded-xl overflow-hidden animate-fade-in-up">
              <div class="relative w-full h-64 bg-gradient-to-r from-gray-900 to-gray-800">
                <img
                  *ngIf="product.img"
                  [src]="product.img"
                  [alt]="product.name"
                  class="w-full h-full object-cover"
                />
                <div *ngIf="!product.img" class="w-full h-full flex items-center justify-center">
                  <span class="material-icons text-7xl theme-muted">inventory_2</span>
                </div>
              </div>
            </div>

            <!-- Detalles técnicos -->
            <div class="theme-card rounded-xl p-4 animate-fade-in-up">
              <div class="flex items-center gap-2 mb-3">
                <span class="material-icons text-sm">info</span>
                <h4 class="font-semibold theme-text text-sm">Detalles técnicos</h4>
              </div>
              <div class="space-y-3">
                <div class="flex justify-between items-center pb-2 border-b theme-border">
                  <span class="text-xs theme-muted">Ranura</span>
                  <span class="text-sm font-semibold theme-text">{{ getSlotLabel(product.slot) }}</span>
                </div>
                <div class="flex justify-between items-center pb-2 border-b theme-border">
                  <span class="text-xs theme-muted">Durabilidad</span>
                  <span class="text-sm font-semibold theme-text">{{ product.durability || "∞" }}</span>
                </div>
                <div class="flex justify-between items-center pb-2 border-b theme-border">
                  <span class="text-xs theme-muted">Acumulable</span>
                  <span class="text-sm font-semibold" [class.theme-status-good]="product.stackable" [class.theme-status-bad]="!product.stackable">
                    {{ product.stackable ? "Sí" : "No" }}
                  </span>
                </div>
                <div class="flex justify-between items-center pb-2 border-b theme-border">
                  <span class="text-xs theme-muted">Duración</span>
                  <span class="text-sm font-semibold theme-text">{{ product.durationHours || 0 }} horas</span>
                </div>
              </div>
            </div>

            <!-- BOTONES DE ACCIÓN -->
            <div class="theme-card rounded-xl p-4 animate-fade-in-up">
              <div class="grid grid-cols-3 gap-3">
                <!-- Volver (1/3) -->
                <button class="header-btn col-span-1 w-full flex items-center justify-center gap-2 py-2.5 rounded-lg" (click)="volver()">
                  <span class="material-icons text-base">arrow_back</span>
                </button>

                <!-- NO comprado - Botón Comprar (2/3) -->
                <ng-container *ngIf="!isOwned && product.active">
                  <button class="theme-btn col-span-2 w-full flex items-center justify-center gap-2 py-2.5 rounded-lg" [disabled]="isLoading || disabledBuy" (click)="solicitarProducto(product)">
                    <span class="material-icons text-base" *ngIf="!isLoading">shopping_cart</span>
                    <span *ngIf="isLoading" class="theme-loading-spinner w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    <span class="text-sm font-medium">Comprar</span>
                  </button>
                </ng-container>

                <!-- Comprado - Dropdown con acciones (2/3) -->
                <ng-container *ngIf="isOwned">
                  <div class="dropdown-container col-span-2">
                    <button class="theme-btn w-full flex items-center justify-center gap-2 py-2.5 rounded-lg" (click)="toggleDropdown($event)">
                      <span class="material-icons text-base">more_vert</span>
                      <span class="text-sm font-medium">Acciones</span>
                      <span class="material-icons text-base">{{ dropdownOpen ? 'expand_less' : 'expand_more' }}</span>
                    </button>

                    <!-- Menú desplegable -->
                    <div *ngIf="dropdownOpen" class="dropdown-menu w-full">
                      <!-- Usar con SUBMENÚ (solo para tecnología) -->
                      <div *ngIf="shouldShowSubmenu" class="submenu-parent">
                        <button class="dropdown-item flex items-center justify-between gap-2 w-full">
                          <div class="flex items-center gap-2">
                            <span class="material-icons text-base">devices</span>
                            <span>Acciones Tecnológicas</span>
                          </div>
                          <span class="material-icons text-sm">chevron_right</span>
                        </button>

                        <!-- Submenú con opciones específicas para tecnología -->
                        <div class="submenu">
                          <!-- Estudiar -->
                          <button class="submenu-item flex items-center gap-2 w-full" (click)="estudiarProducto()">
                            <span class="material-icons text-sm">menu_book</span>
                            <span>Estudiar</span>
                            <span class="text-xs theme-muted ml-auto">+XP</span>
                          </button>

                          <!-- Buscar información -->
                          <button class="submenu-item flex items-center gap-2 w-full" (click)="buscarInformacion()">
                            <span class="material-icons text-sm">search</span>
                            <span>Buscar información</span>
                            <span class="text-xs theme-muted ml-auto">Web</span>
                          </button>

                          <!-- Buscar empleo -->
                          <button class="submenu-item flex items-center gap-2 w-full" (click)="buscarEmpleo()">
                            <span class="material-icons text-sm">work</span>
                            <span>Buscar empleo</span>
                            <span class="text-xs theme-muted ml-auto">LinkedIn</span>
                          </button>

                          <!-- Ver tutoriales -->
                          <button class="submenu-item flex items-center gap-2 w-full" (click)="verTutoriales()">
                            <span class="material-icons text-sm">ondemand_video</span>
                            <span>Ver tutoriales</span>
                            <span class="text-xs theme-muted ml-auto">YouTube</span>
                          </button>

                          <!-- Practicar -->
                          <button class="submenu-item flex items-center gap-2 w-full" (click)="practicar()">
                            <span class="material-icons text-sm">code</span>
                            <span>Practicar</span>
                            <span class="text-xs theme-muted ml-auto">Ejercicios</span>
                          </button>

                          <div class="border-t theme-border my-1"></div>

                          <!-- Usar (consumir) -->
                          <button class="submenu-item flex items-center gap-2 w-full" (click)="usarProducto()">
                            <span class="material-icons text-sm">play_arrow</span>
                            <span>Usar (Consumir)</span>
                            <span class="text-xs theme-status-warning ml-auto">Consumible</span>
                          </button>
                        </div>
                      </div>

                      <!-- Si no es tecnología, mostrar solo Usar normal -->
                      <div *ngIf="!shouldShowSubmenu" class="submenu-parent">
                        <button class="dropdown-item flex items-center justify-between gap-2 w-full" (click)="usarProducto()">
                          <div class="flex items-center gap-2">
                            <span class="material-icons text-base">play_arrow</span>
                            <span>Usar</span>
                          </div>
                        </button>
                      </div>

                      <!-- Vender -->
                      <button *ngIf="product.sellable" class="dropdown-item flex items-center gap-2 w-full" (click)="venderProducto()">
                        <span class="material-icons text-base">sell</span>
                        <span>Vender ({{ formatCurrency(getSellPrice()) }})</span>
                      </button>
                    </div>
                  </div>
                </ng-container>
              </div>
            </div>

            <!-- Tip informativo -->
            <div class="theme-gradient-light rounded-xl p-4">
              <div class="flex items-start gap-2">
                <span class="material-icons text-base">lightbulb</span>
                <div>
                  <p class="theme-text font-medium text-sm">💡 ¿Sabías que?</p>
                  <p class="theme-muted text-xs mt-1 leading-relaxed">
                    Los productos tecnológicos pueden usarse para estudiar, buscar información o encontrar empleo relacionado con la tecnología.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div *ngIf="!isLoading && !product" class="flex flex-col items-center justify-center py-20 text-center">
        <div class="w-20 h-20 mx-auto mb-4 rounded-full theme-bg-alt flex items-center justify-center">
          <span class="material-icons text-4xl theme-muted">inventory_2</span>
        </div>
        <h3 class="text-lg font-semibold theme-text mb-2">Producto no encontrado</h3>
        <p class="text-sm theme-muted">El producto que buscas no existe o ha sido eliminado.</p>
      </div>

      <!-- Loading State -->
      <div *ngIf="isLoading && !product" class="flex items-center justify-center min-h-screen">
        <div class="text-center">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-color mx-auto mb-4"></div>
          <p class="theme-muted">Cargando...</p>
        </div>
      </div>
    </div>

    <app-snackbar
      *ngIf="showSaveNotification"
      [message]="showNotificationMessage"
      [title]="showNotificationTitle"
      [type]="showNotificationType"
      [duration]="3000"
      [position]="'top-right'"
      [actionText]="'Deshacer'"
    ></app-snackbar>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .dropdown-container {
        position: relative;
      }

      .dropdown-menu {
        position: absolute;
        top: calc(100% + 0.25rem);
        right: 0;
        min-width: 200px;
        background: var(--dropdown-bg);
        color: var(--dropdown-text);
        backdrop-filter: blur(6px);
        box-shadow: 0 6px 18px oklch(0.08 0.02 260 / 0.3);
        border-radius: 0.5rem;
        z-index: 9999;
        border: 1px solid var(--btn-primary-border);
        padding: 0.25rem 0;
      }

      .dropdown-item {
        padding: 0.6rem 1rem;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        width: 100%;
        border: none;
        background: transparent;
        color: inherit;
        text-align: left;
        font-size: 0.8rem;
        cursor: pointer;
        transition: all 0.15s ease;
      }

      .dropdown-item:hover {
        background: var(--dropdown-hover);
      }

      /* Submenú */
      .submenu-parent {
        position: relative;
      }

      .submenu {
        position: absolute;
        top: 0;
        right: 100%;
        min-width: 200px;
        background: var(--dropdown-bg);
        color: var(--dropdown-text);
        backdrop-filter: blur(6px);
        box-shadow: 0 6px 18px oklch(0.08 0.02 260 / 0.3);
        border-radius: 0.5rem;
        z-index: 10001;
        border: 1px solid var(--btn-primary-border);
        padding: 0.25rem 0;
        margin-right: 4px;
        opacity: 0;
        visibility: hidden;
        transition: opacity 0.2s ease, visibility 0.2s ease;
      }

      .submenu-parent:hover .submenu {
        opacity: 1;
        visibility: visible;
      }

      @media (max-width: 768px) {
        .submenu {
          right: auto;
          left: 100%;
          margin-right: 0;
          margin-left: 4px;
        }
      }

      .submenu-item {
        padding: 0.5rem 1rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        width: 100%;
        border: none;
        background: transparent;
        color: inherit;
        text-align: left;
        font-size: 0.75rem;
        cursor: pointer;
        transition: all 0.15s ease;
      }

      .submenu-item:hover {
        background: var(--dropdown-hover);
      }
    `,
  ],
})
export class InfoProductComponent {
  @Input() product: any;
  @Input() isOwned: boolean = false;
  @Input() quantity: number = 1;
  @Input() inventoryItemId: number | null = null;
  @Input() disabledBuy: boolean = false;

  @Output() closed = new EventEmitter<void>();
  @Output() buyProduct = new EventEmitter<any>();
  @Output() sellProduct = new EventEmitter<any>();
  @Output() useProduct = new EventEmitter<any>();
  @Output() useProductWithQuantity = new EventEmitter<{ product: any; quantity: number }>();
  @Output() deleteProduct = new EventEmitter<any>();

  // Nuevos outputs para acciones tecnológicas
  @Output() estudiar = new EventEmitter<any>();
  @Output() buscarInfo = new EventEmitter<any>();
  @Output() buscarEmpleoEvent = new EventEmitter<any>();
  @Output() verTutorialesEvent = new EventEmitter<any>();
  @Output() practicarEvent = new EventEmitter<any>();

  isLoading = false;
  dropdownOpen = false;

  showSaveNotification = false;
  showNotificationMessage = '';
  showNotificationTitle = '';
  showNotificationType: 'success' | 'error' | 'warning' | 'info' = 'success';

  get shouldShowSubmenu(): boolean {
    return this.product?.category === 'TECNOLOGIA' && this.isOwned;
  }

  @HostListener('document:click', ['$event'])
  handleDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    const dropdownContainer = document.querySelector('.dropdown-container');
    const submenu = document.querySelector('.submenu');

    const isClickInsideDropdown = dropdownContainer?.contains(target);
    const isClickInsideSubmenu = submenu?.contains(target);

    if (this.dropdownOpen && !isClickInsideDropdown && !isClickInsideSubmenu) {
      this.dropdownOpen = false;
    }
  }

  toggleDropdown(event: Event) {
    event.stopPropagation();
    this.dropdownOpen = !this.dropdownOpen;
  }

  solicitarProducto(product: any) {
    this.buyProduct.emit(product);
    this.dropdownOpen = false;
  }

  usarProducto() {
    this.useProduct.emit(this.product);
    this.dropdownOpen = false;
  }

  usarProductoConCantidad(quantity: number) {
    this.useProductWithQuantity.emit({ product: this.product, quantity });
    this.dropdownOpen = false;
  }

  venderProducto() {
    this.sellProduct.emit(this.product);
    this.dropdownOpen = false;
  }

  volver() {
    this.closed.emit();
  }

  // Acciones tecnológicas
  estudiarProducto() {
    this.estudiar.emit(this.product);
    this.dropdownOpen = false;
  }

  buscarInformacion() {
    this.buscarInfo.emit(this.product);
    this.dropdownOpen = false;
  }

  buscarEmpleo() {
    this.buscarEmpleoEvent.emit(this.product);
    this.dropdownOpen = false;
  }

  verTutoriales() {
    this.verTutorialesEvent.emit(this.product);
    this.dropdownOpen = false;
  }

  practicar() {
    this.practicarEvent.emit(this.product);
    this.dropdownOpen = false;
  }

  getSellPrice(): number {
    const price = this.product.finalPrice || this.product.price;
    return Math.floor(price * 0.7);
  }

  formatCurrency(value: number): string {
    if (!value) return '0 €';
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
    }).format(value);
  }

  getRarityLabel(rarity: string): string {
    const labels: Record<string, string> = {
      COMMON: 'Común',
      UNCOMMON: 'Poco común',
      RARE: 'Raro',
      EPIC: 'Épico',
      LEGENDARY: 'Legendario',
      MYTHIC: 'Mítico',
    };
    return labels[rarity] || rarity;
  }

  getRarityClass(rarity: string): string {
    const classes: Record<string, string> = {
      COMMON: 'theme-status-muted',
      UNCOMMON: 'theme-status-good',
      RARE: 'theme-status-info',
      EPIC: 'theme-status-excellent',
      LEGENDARY: 'theme-status-warning',
      MYTHIC: 'theme-status-bad',
    };
    return classes[rarity] || 'theme-status-muted';
  }

  getCategoryLabel(category: string): string {
    const labels: Record<string, string> = {
      ALIMENTACION: 'Alimentación',
      VIVIENDA: 'Vivienda',
      TRANSPORTE: 'Transporte',
      SALUD: 'Salud',
      ENTRETENIMIENTO: 'Entretenimiento',
      TECNOLOGIA: 'Tecnología',
      SOCIAL: 'Social',
      EDUCACION: 'Educación',
      DEPORTE: 'Deporte',
      MODA: 'Moda',
      HEALTH: 'Bienestar',
      VIAJES: 'Viajes',
      HOBBY: 'Hobby',
      MASCOTAS: 'Mascotas',
      GASTRONOMIA: 'Gastronomía',
    };
    return labels[category] || category;
  }

  getUsageTypeLabel(usageType: string): string {
    const labels: Record<string, string> = {
      CONSUMABLE: 'Consumible',
      REUSABLE: 'Reutilizable',
      SUBSCRIPTION: 'Suscripción',
      EQUIPMENT: 'Equipo',
    };
    return labels[usageType] || usageType;
  }

  getUsageTypeClass(usageType: string): string {
    const classes: Record<string, string> = {
      CONSUMABLE: 'theme-status-warning',
      REUSABLE: 'theme-status-info',
      SUBSCRIPTION: 'theme-status-good',
      EQUIPMENT: 'theme-status-info',
    };
    return classes[usageType] || 'theme-status-muted';
  }

  getUsageTypeIcon(usageType: string): string {
    const icons: Record<string, string> = {
      CONSUMABLE: 'local_cafe',
      REUSABLE: 'autorenew',
      SUBSCRIPTION: 'subscriptions',
      EQUIPMENT: 'settings',
    };
    return icons[usageType] || 'inventory';
  }

  getSlotLabel(slot: string): string {
    const labels: Record<string, string> = {
      NONE: 'Ninguna',
      HEAD: 'Cabeza',
      CHEST: 'Pecho',
      LEGS: 'Piernas',
      FEET: 'Pies',
      HANDS: 'Manos',
      MAIN_HAND: 'Mano principal',
      OFF_HAND: 'Mano secundaria',
      TWO_HANDS: 'Dos manos',
      ACCESSORY: 'Accesorio',
    };
    return labels[slot] || slot || 'Ninguna';
  }

  getInstantEffects(): any[] {
    return this.product?.instantEffects || [];
  }

  hasInstantEffects(): boolean {
    return this.getInstantEffects().length > 0;
  }

  getPassiveEffects(): any[] {
    return this.product?.passiveEffects || [];
  }

  hasPassiveEffects(): boolean {
    return this.getPassiveEffects().length > 0;
  }

  getEffectIcon(type: string): string {
    const icons: Record<string, string> = {
      HEAL: 'favorite',
      DAMAGE: 'flash_on',
      MANA: 'bolt',
      EXPERIENCE: 'stars',
      GOLD: 'attach_money',
      STATS: 'trending_up',
    };
    return icons[type] || 'bolt';
  }

  getEffectLabel(type: string): string {
    const labels: Record<string, string> = {
      HEAL: 'Curación',
      DAMAGE: 'Daño',
      MANA: 'Maná',
      EXPERIENCE: 'Experiencia',
      GOLD: 'Oro',
      STATS: 'Estadísticas',
    };
    return labels[type] || type;
  }

  getEffectValue(effect: any): number {
    return effect.value || effect.amount || 0;
  }

  getPassiveEffectIcon(stat: string): string {
    const icons: Record<string, string> = {
      STRENGTH: 'fitness_center',
      INTELLIGENCE: 'psychology',
      DEXTERITY: 'speed',
      CONSTITUTION: 'health_and_safety',
      LUCK: 'casino',
    };
    return icons[stat] || 'trending_up';
  }

  getPassiveEffectLabel(stat: string): string {
    const labels: Record<string, string> = {
      STRENGTH: 'Fuerza',
      INTELLIGENCE: 'Inteligencia',
      DEXTERITY: 'Destreza',
      CONSTITUTION: 'Constitución',
      LUCK: 'Suerte',
    };
    return labels[stat] || stat;
  }

  getPassiveEffectValue(effect: any): number {
    return effect.value || effect.amount || 0;
  }

  getPassiveTriggerLabel(trigger: string): string {
    const labels: Record<string, string> = {
      ALWAYS: 'Siempre activo',
      ON_HIT: 'Al golpear',
      ON_CAST: 'Al lanzar habilidad',
      ON_KILL: 'Al matar enemigo',
      LOW_HEALTH: 'Al tener poca vida',
    };
    return labels[trigger] || trigger;
  }
}
