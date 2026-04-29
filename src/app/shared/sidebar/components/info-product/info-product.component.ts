import { BaseService } from './../../../../models/services/base/base-service.service';
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { environment } from '../../../../../enviroments/environment';
import { UserService } from '../../../../models/services/users/users.service';

const endpoint = environment.baseUrlSpring + 'inventory';

@Component({
  selector: 'app-info-product',
  imports: [CommonModule],
  templateUrl: './info-product.component.html',
  styleUrl: './info-product.component.scss',
})
export class InfoProductComponent implements OnInit {
  isLoading = false;
  @Output() closed = new EventEmitter<any>();
  @Output() useProduct = new EventEmitter<any>();
  @Output() sellProduct = new EventEmitter<any>();
  @Output() deleteProduct = new EventEmitter<any>();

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
    instantEffects: [],
    passiveEffects: [],
  };

  @Input() isOwned = false;
  @Input() inventoryItemId: number | null = null;
  @Input() quantity = 1;

  constructor(
    private userService: UserService,
    private baseService: BaseService,
  ) {}

  ngOnInit(): void {
    console.log('Producto:', this.product, 'Owned:', this.isOwned);
  }

  volver(): void {
    this.closed.emit(null);
  }

  // ========== ACCIONES PARA PRODUCTO NO ADQUIRIDO (TIENDA) ==========
  solicitarProducto(product: any): void {
    const characterId = this.userService.user?.persons?.id;
    const url = `${endpoint}/buy/${characterId}/${product.id}?quantity=1`;

    this.isLoading = true;
    this.baseService.postItem(url, {}).subscribe({
      next: (response: any) => {
        console.log('Producto adquirido:', response);
        this.userService.reloadData();
        setTimeout(() => {
          this.isLoading = false;
          this.closed.emit(product);
        }, 3000);
      },
      error: (error: any) => {
        console.error('Error al adquirir producto:', error);
        this.isLoading = false;
      },
    });
  }

  // ========== ACCIONES PARA PRODUCTO YA ADQUIRIDO (INVENTARIO) ==========

  usarProducto(): void {
    if (!this.inventoryItemId) {
      console.error('No se puede usar: falta inventoryItemId');
      return;
    }

    this.isLoading = true;
    const characterId = this.userService.user?.persons?.id;
    const url = `${endpoint}/use/${characterId}/${this.inventoryItemId}?quantity=1`;

    this.baseService.postItem(url, {}).subscribe({
      next: (response: any) => {
        console.log('Producto usado:', response);
        this.userService.reloadData();
        setTimeout(() => {
          this.isLoading = false;
          this.useProduct.emit(this.product);
          this.closed.emit(this.product);
        }, 2000);
      },
      error: (error: any) => {
        console.error('Error al usar producto:', error);
        this.isLoading = false;
      },
    });
  }

  venderProducto(): void {
    if (!this.inventoryItemId) {
      console.error('No se puede vender: falta inventoryItemId');
      return;
    }

    this.isLoading = true;
    const characterId = this.userService.user?.persons?.id;
    const url = `${endpoint}/sell/${this.inventoryItemId}/${characterId}?quantity=1`;

    this.baseService.postItem(url, {}).subscribe({
      next: (response: any) => {
        console.log('Producto vendido:', response);
        this.userService.reloadData();
        setTimeout(() => {
          this.isLoading = false;
          this.sellProduct.emit(this.product);
          this.closed.emit(this.product);
        }, 2000);
      },
      error: (error: any) => {
        console.error('Error al vender producto:', error);
        this.isLoading = false;
      },
    });
  }

  eliminarProducto(): void {
    if (!this.inventoryItemId) {
      console.error('No se puede eliminar: falta inventoryItemId');
      return;
    }

    this.isLoading = true;
    // Endpoint para eliminar (si existe)
    // const url = `${endpoint}/delete/${this.inventoryItemId}`;
    // this.baseService.deleteItem(url).subscribe({...});
  }

  // ========== MÉTODOS AUXILIARES ==========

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
    };
    return classes[usageType] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
  }

  getUsageTypeIcon(usageType: string): string {
    const icons: Record<string, string> = {
      CONSUMABLE: 'inventory',
      REUSABLE: 'autorenew',
      SUBSCRIPTION: 'subscriptions',
    };
    return icons[usageType] || 'shopping_cart';
  }

  getUsageTypeLabel(usageType: string): string {
    const labels: Record<string, string> = {
      CONSUMABLE: 'Consumible',
      REUSABLE: 'Reutilizable',
      SUBSCRIPTION: 'Suscripción',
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
