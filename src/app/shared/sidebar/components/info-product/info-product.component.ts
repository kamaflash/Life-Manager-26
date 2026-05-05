import { BaseService } from './../../../../models/services/base/base-service.service';
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, OnDestroy } from '@angular/core';
import { environment } from '../../../../../enviroments/environment';
import { UserService } from '../../../../models/services/users/users.service';
import { SnackbarComponent, SnackbarType } from "../../../snackbar/snackbar.component";

const endpoint = environment.baseUrlSpring + 'inventory';

@Component({
  selector: 'app-info-product',
  imports: [CommonModule, SnackbarComponent],
  templateUrl: './info-product.component.html',
  styleUrl: './info-product.component.scss',
})
export class InfoProductComponent implements OnInit, OnDestroy {
  isLoading = false;
  @Output() closed = new EventEmitter<any>();
  @Output() useProduct = new EventEmitter<any>();
  @Output() sellProduct = new EventEmitter<any>();
  @Output() deleteProduct = new EventEmitter<any>();
  @Output() equipProduct = new EventEmitter<any>();

  @Input() product: any = {
    id: 0,
    name: '',
    description: '',
    img: '',
    icon: '',
    pa: 1,
    category: '',
    usageType: '',
    price: 0,
    finalPrice: 0,
    rarity: 'COMMON',
    requiredLevel: 1,
    slot: 'NONE',
    isConsumable: true,
    stackable: true,
    cooldownHours: 0,
    durability: 0,
    active: true,
    sellable: true,
    equipped: false,
    instantEffects: [],
    passiveEffects: [],
  };

  @Input() isOwned = false;
  @Input() inventoryItemId: number | null = null;
  @Input() quantity = 1;

  disabledBuy: boolean = false;
  showSaveNotification: boolean = false;
  showNotificationMessage: string = '';
  showNotificationTitle: string = '';
  showNotificationType: SnackbarType = 'error';

  // Variables para el dropdown
  showDropdown: boolean = false;
  private clickOutsideListener: any;

  constructor(
    private userService: UserService,
    private baseService: BaseService,
  ) {}

  ngOnInit(): void {
    console.log('Producto:', this.product, 'Owned:', this.isOwned);
    if (this.product.price > (this.userService.user?.persons?.accounts[0]?.balance || 0)) {
      this.disabledBuy = true;
    } else {
      this.disabledBuy = false;
    }
  }

  ngOnDestroy(): void {
    this.removeClickListener();
  }

  volver(): void {
    this.closed.emit(null);
  }

  // ========== VERIFICAR ACCIONES DISPONIBLES ==========

  hasAvailableActions(): boolean {
    if (!this.product || !this.product.active) return false;

    if (!this.isOwned) {
      // En la tienda: solo mostrar comprar si está activo y tiene precio
      return this.product.active;
    } else {
      // En inventario: mostrar según tipo de producto
      const hasUseAction = this.product.usageType === 'CONSUMABLE';
      const hasEquipAction = this.product.usageType === 'EQUIPMENT';
      const hasSellAction = this.product.sellable === true;
      return hasUseAction || hasEquipAction || hasSellAction;
    }
  }

  // ========== ACCIONES PARA PRODUCTO NO ADQUIRIDO (TIENDA) ==========

  solicitarProducto(product: any): void {
    const characterId = this.userService.user?.persons?.id;
    const url = `${endpoint}/buy/${characterId}/${product.id}?quantity=1`;

    this.isLoading = true;
    this.baseService.postItem(url, {}).subscribe({
      next: (response: any) => {
        const success = response.success;
        if (!success) {
          this.showNotification('Error', response.message || 'No se pudo adquirir el producto', 'error');
          this.isLoading = false;
          return;
        } else {
          this.showNotification('¡Éxito!', 'Producto adquirido correctamente', 'success');
        }
        this.userService.reloadData();
        setTimeout(() => {
          this.isLoading = false;
          this.closeDropdown();
          this.closed.emit(product);
        }, 2000);
      },
      error: (error: any) => {
        console.error('Error al adquirir producto:', error);
        this.showNotification('Error', 'Error al adquirir el producto', 'error');
        this.isLoading = false;
      },
    });
  }

  // ========== ACCIONES PARA PRODUCTO YA ADQUIRIDO (INVENTARIO) ==========

  usarProducto(): void {
    if (!this.inventoryItemId) {
      console.error('No se puede usar: falta inventoryItemId');
      this.showNotification('Error', 'No se puede usar el producto', 'error');
      return;
    }

    this.isLoading = true;
    const characterId = this.userService.user?.persons?.id;
    const url = `${endpoint}/use/${characterId}/${this.inventoryItemId}?quantity=1`;

    this.baseService.postItem(url, {}).subscribe({
      next: (response: any) => {
        const success = response.success;
        if (!success) {
          this.showNotification('Error', response.message || 'No se pudo usar el producto', 'error');
          this.isLoading = false;
          return;
        } else {
          this.showNotification('¡Éxito!', response.message || 'Producto usado correctamente', 'success');
        }
        this.userService.reloadData();
        setTimeout(() => {
          this.isLoading = false;
          this.closeDropdown();
          this.useProduct.emit(this.product);
          this.closed.emit(this.product);
        }, 2000);
      },
      error: (error: any) => {
        console.error('Error al usar producto:', error);
        this.showNotification('Error', 'Error al usar el producto', 'error');
        this.isLoading = false;
      },
    });
  }

  venderProducto(): void {
    if (!this.inventoryItemId) {
      console.error('No se puede vender: falta inventoryItemId');
      this.showNotification('Error', 'No se puede vender el producto', 'error');
      return;
    }

    this.isLoading = true;
    const characterId = this.userService.user?.persons?.id;
    const url = `${endpoint}/sell/${this.inventoryItemId}/${characterId}?quantity=1`;

    this.baseService.postItem(url, {}).subscribe({
      next: (response: any) => {
        console.log('Producto vendido:', response);
        this.showNotification('¡Éxito!', 'Producto vendido correctamente', 'success');
        this.userService.reloadData();
        setTimeout(() => {
          this.isLoading = false;
          this.closeDropdown();
          this.sellProduct.emit(this.product);
          this.closed.emit(this.product);
        }, 2000);
      },
      error: (error: any) => {
        console.error('Error al vender producto:', error);
        this.showNotification('Error', 'Error al vender el producto', 'error');
        this.isLoading = false;
      },
    });
  }

  toggleEquipProduct(): void {
    if (!this.inventoryItemId) {
      console.error('No se puede equipar: falta inventoryItemId');
      this.showNotification('Error', 'No se puede equipar el producto', 'error');
      return;
    }

    this.isLoading = true;
    const characterId = this.userService.user?.persons?.id;
    const action = this.product.equipped ? 'unequip' : 'equip';
    const url = `${endpoint}/${action}/${characterId}/${this.inventoryItemId}`;

    this.baseService.postItem(url, {}).subscribe({
      next: (response: any) => {
        const success = response.success;
        if (!success) {
          this.showNotification('Error', response.message || `No se pudo ${action}ar el producto`, 'error');
          this.isLoading = false;
          return;
        } else {
          this.product.equipped = !this.product.equipped;
          this.showNotification('¡Éxito!', response.message || `Producto ${action}ado correctamente`, 'success');
        }
        this.userService.reloadData();
        setTimeout(() => {
          this.isLoading = false;
          this.closeDropdown();
          this.equipProduct.emit(this.product);
        }, 2000);
      },
      error: (error: any) => {
        console.error(`Error al ${action}ar producto:`, error);
        this.showNotification('Error', `Error al ${action}ar el producto`, 'error');
        this.isLoading = false;
      },
    });
  }

  // ========== MÉTODOS DEL DROPDOWN ==========

  toggleDropdown(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }

    if (this.isLoading || (!this.isOwned && this.disabledBuy)) {
      return;
    }

    this.showDropdown = !this.showDropdown;

    if (this.showDropdown) {
      setTimeout(() => {
        this.clickOutsideListener = (event: MouseEvent) => {
          const target = event.target as HTMLElement;
          const dropdownContainer = target.closest('.relative');
          if (!dropdownContainer) {
            this.closeDropdown();
          }
        };
        document.addEventListener('click', this.clickOutsideListener);
      }, 0);
    } else {
      this.removeClickListener();
    }
  }

  closeDropdown(): void {
    this.showDropdown = false;
    this.removeClickListener();
  }

  private removeClickListener(): void {
    if (this.clickOutsideListener) {
      document.removeEventListener('click', this.clickOutsideListener);
      this.clickOutsideListener = null;
    }
  }

  // ========== MÉTODOS AUXILIARES ==========

  getDropdownButtonText(): string {
    if (this.isOwned && this.product?.active) {
      if (this.product.usageType === 'CONSUMABLE') {
        return 'Usar producto';
      } else if (this.product.usageType === 'EQUIPMENT') {
        return this.product.equipped ? 'Desequipar' : 'Equipar';
      }
      return 'Acciones';
    }
    if (!this.isOwned && this.product?.active) {
      return `Comprar por ${this.formatCurrency(this.product.finalPrice || this.product.price)}`;
    }
    return 'Acciones';
  }

  getSellPrice(): number {
    const price = this.product.finalPrice || this.product.price;
    return Math.floor(price * 0.5);
  }

  private showNotification(title: string, message: string, type: SnackbarType): void {
    this.showNotificationTitle = title;
    this.showNotificationMessage = message;
    this.showNotificationType = type;
    this.showSaveNotification = true;

    setTimeout(() => {
      this.showSaveNotification = false;
    }, 3000);
  }

  // ========== MÉTODOS DE FORMATEO Y UTILIDADES ==========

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
      SEGUROS: 'Seguros',
      OTROS: 'Otros',
    };
    return labels[category] || category;
  }

  formatCurrency(amount: number): string {
    if (amount === undefined || amount === null) amount = 0;
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  // Efectos Instantáneos
  getInstantEffects(): any[] {
    return this.product.instantEffects || [];
  }

  hasInstantEffects(): boolean {
    return this.getInstantEffects().length > 0;
  }

  getEffectLabel(type: string): string {
    const labels: Record<string, string> = {
      HEALTH_RESTORE: 'Salud',
      ENERGY_RESTORE: 'Energía',
      STRESS_REDUCTION: 'Reducción de estrés',
      XP_ACADEMY_BOOST: 'XP Académico',
      XP_JOB_BOOST: 'XP Laboral',
      TRAVEL_SPEED: 'Velocidad de viaje',
      STUDY_EFFICIENCY: 'Eficiencia de estudio',
      WORK_EFFICIENCY: 'Eficiencia laboral',
      SALARY_BONUS: 'Bonus salarial',
      HAPPINESS_BOOST: 'Felicidad',
      DOUBLE_XP: 'Doble XP',
      INTELLIGENCE_BOOST: 'Inteligencia',
      CHARISMA_BOOST: 'Carisma',
      CREATIVITY_BOOST: 'Creatividad',
      RESILIENCE_BOOST: 'Resiliencia',
    };
    return labels[type] || type;
  }

  getEffectIcon(type: string): string {
    const icons: Record<string, string> = {
      HEALTH_RESTORE: 'favorite',
      ENERGY_RESTORE: 'bolt',
      STRESS_REDUCTION: 'psychology',
      XP_ACADEMY_BOOST: 'school',
      XP_JOB_BOOST: 'work',
      TRAVEL_SPEED: 'speed',
      STUDY_EFFICIENCY: 'menu_book',
      WORK_EFFICIENCY: 'trending_up',
      SALARY_BONUS: 'payments',
      HAPPINESS_BOOST: 'sentiment_satisfied',
      DOUBLE_XP: 'auto_awesome',
      INTELLIGENCE_BOOST: 'psychology',
      CHARISMA_BOOST: 'group',
      CREATIVITY_BOOST: 'palette',
      RESILIENCE_BOOST: 'shield',
    };
    return icons[type] || 'tune';
  }

  getEffectValue(effect: any): number {
    if (effect.isRandom) {
      return effect.minAmount || 0;
    }
    return effect.amount || 0;
  }

  getEffectFormattedDescription(effect: any): string {
    return effect.formattedDescription || `${this.getEffectLabel(effect.type)}: ${this.getEffectValue(effect)}`;
  }

  getRarityClass(rarity: string): string {
    const classes: Record<string, string> = {
      COMMON: 'bg-gray-500 text-white',
      UNCOMMON: 'bg-green-500 text-white',
      RARE: 'bg-blue-500 text-white',
      EPIC: 'bg-purple-500 text-white',
      LEGENDARY: 'bg-orange-500 text-white',
      MYTHIC: 'bg-red-500 text-white',
    };
    return classes[rarity] || 'bg-gray-500 text-white';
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

  getUsageTypeClass(usageType: string): string {
    const classes: Record<string, string> = {
      CONSUMABLE: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
      REUSABLE: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
      SUBSCRIPTION: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
      EQUIPMENT: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
    };
    return classes[usageType] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
  }

  getUsageTypeIcon(usageType: string): string {
    const icons: Record<string, string> = {
      CONSUMABLE: 'inventory',
      REUSABLE: 'autorenew',
      SUBSCRIPTION: 'subscriptions',
      EQUIPMENT: 'shield',
    };
    return icons[usageType] || 'shopping_cart';
  }

  getUsageTypeLabel(usageType: string): string {
    const labels: Record<string, string> = {
      CONSUMABLE: 'Consumible',
      REUSABLE: 'Reutilizable',
      SUBSCRIPTION: 'Suscripción',
      EQUIPMENT: 'Equipable',
    };
    return labels[usageType] || usageType;
  }

  getSlotLabel(slot: string): string {
    const labels: Record<string, string> = {
      HEAD: 'Cabeza',
      BODY: 'Cuerpo',
      LEGS: 'Piernas',
      FEET: 'Pies',
      ACCESSORY: 'Accesorio',
      VEHICLE: 'Vehículo',
      TOOL: 'Herramienta',
      NONE: 'Sin ranura',
    };
    return labels[slot] || slot;
  }

  // ========== EFECTOS PASIVOS ==========

  getPassiveEffects(): any[] {
    return this.product.passiveEffects || [];
  }

  hasPassiveEffects(): boolean {
    return this.getPassiveEffects().length > 0;
  }

  getPassiveEffectValue(effect: any): number {
    return effect.value || 0;
  }

  getPassiveEffectLabel(stat: string): string {
    const labels: Record<string, string> = {
      HEALTH: 'Salud',
      ENERGY: 'Energía',
      STRESS: 'Estrés',
      HAPPINESS: 'Felicidad',
      INTELLIGENCE: 'Inteligencia',
      CHARISMA: 'Carisma',
      CREATIVITY: 'Creatividad',
      RESILIENCE: 'Resiliencia',
      TRAVEL_SPEED: 'Velocidad de viaje',
      STUDY_EFFICIENCY: 'Eficiencia de estudio',
      WORK_EFFICIENCY: 'Eficiencia laboral',
      NETWORKING_BONUS: 'Bonus de networking',
      FLEXIBILITY: 'Flexibilidad',
    };
    return labels[stat] || stat;
  }

  getPassiveEffectIcon(stat: string): string {
    const icons: Record<string, string> = {
      HEALTH: 'favorite',
      ENERGY: 'bolt',
      STRESS: 'psychology',
      HAPPINESS: 'sentiment_satisfied',
      INTELLIGENCE: 'psychology',
      CHARISMA: 'group',
      CREATIVITY: 'palette',
      RESILIENCE: 'shield',
      TRAVEL_SPEED: 'speed',
      STUDY_EFFICIENCY: 'menu_book',
      WORK_EFFICIENCY: 'trending_up',
      NETWORKING_BONUS: 'people',
      FLEXIBILITY: 'self_improvement',
    };
    return icons[stat] || 'tune';
  }

  getPassiveTriggerLabel(trigger: string): string {
    const labels: Record<string, string> = {
      ALWAYS: 'Siempre activo',
      DAILY_RESET: 'Activo cada día',
      ON_WORK_START: 'Al empezar a trabajar',
      ON_WORK_END: 'Al terminar de trabajar',
      ON_STUDY_START: 'Al empezar a estudiar',
      ON_STUDY_END: 'Al terminar de estudiar',
      ON_TRAVEL: 'Al viajar',
      ON_USE: 'Al usar',
    };
    return labels[trigger] || trigger;
  }
}
