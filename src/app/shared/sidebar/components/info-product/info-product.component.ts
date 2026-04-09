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
    name: 'Alquiler Estudio',
    description: 'Pequeño estudio en el centro de la ciudad.',
    img: '',
    price: 800,
    pa: 4,
    cooldownHours: 24,
    stackable: false,
    sellable: false,
    rarity: 'COMMON',
    usageType: 'CONSUMABLE',
    category: 'VIVIENDA',
    active: true,
    effects: [
      { category: 'ENERGY', value: -5 },
      { category: 'STRESS', value: -10 },
      { category: 'HAPPINESS', value: 10 }
    ],
  };

  // 🔥 NUEVO: Indica si el producto ya está en el inventario
  @Input() isOwned: boolean = false;

  // 🔥 NUEVO: ID del item en inventario (para usar/vender/eliminar)
  @Input() inventoryItemId: number | null = null;

  // 🔥 NUEVO: Cantidad en inventario
  @Input() quantity: number = 1;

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
    const url: string = `${endpoint}/buy/${characterId}/${product.id}/${product.pa}`;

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

  /**
   * Usar producto del inventario
   */
  usarProducto(): void {
    if (!this.inventoryItemId) {
      console.error('No se puede usar: falta inventoryItemId');
      return;
    }

    this.isLoading = true;
    const url = `${endpoint}/use/${this.inventoryItemId}?characterId=${this.userService.user?.persons?.id}`;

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

  /**
   * Vender producto del inventario
   */
  venderProducto(): void {
    if (!this.inventoryItemId) {
      console.error('No se puede vender: falta inventoryItemId');
      return;
    }

    this.isLoading = true;
    const url = `${endpoint}/sell/${this.inventoryItemId}?characterId=${this.userService.user?.persons?.id}&quantity=1`;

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

  /**
   * Eliminar producto del inventario
   */
  eliminarProducto(): void {
    if (!this.inventoryItemId) {
      console.error('No se puede eliminar: falta inventoryItemId');
      return;
    }

    this.isLoading = true;
    const url = `${endpoint}/delete/${this.inventoryItemId}`;

    // this.baseService.deleteItem(url).subscribe({
    //   next: (response: any) => {
    //     console.log('Producto eliminado:', response);
    //     this.userService.reloadData();
    //     setTimeout(() => {
    //       this.isLoading = false;
    //       this.deleteProduct.emit(this.product);
    //       this.closed.emit(this.product);
    //     }, 2000);
    //   },
    //   error: (error: any) => {
    //     console.error('Error al eliminar producto:', error);
    //     this.isLoading = false;
    //   },
    // });
  }

  // ========== MÉTODOS AUXILIARES ==========

  getCategoryLabel(category: string): string {
    const labels: { [key: string]: string } = {
      ALIMENTACION: 'Alimentación',
      RESTAURANTE: 'Restaurante',
      COMIDA_RAPIDA: 'Comida Rápida',
      VIVIENDA: 'Vivienda',
      MUEBLES: 'Muebles',
      DECORACION: 'Decoración',
      ELECTRODOMESTICOS: 'Electrodomésticos',
      TRANSPORTE: 'Transporte',
      VEHICULO: 'Vehículo',
      SERVICIO_TRANSPORTE: 'Servicio Transporte',
      SALUD: 'Salud',
      DEPORTE: 'Deporte',
      BIENESTAR: 'Bienestar',
      ENTRETENIMIENTO: 'Entretenimiento',
      CULTURA: 'Cultura',
      OCIO: 'Ocio',
      TECNOLOGIA: 'Tecnología',
      ELECTRONICA: 'Electrónica',
      SOFTWARE: 'Software',
      SOCIAL: 'Social',
      EVENTO: 'Evento',
      EDUCACION: 'Educación',
      LIBRO: 'Libro',
      CURSO: 'Curso',
      SUSCRIPCION: 'Suscripción',
      SERVICIO: 'Servicio'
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

  getEffectLabel(category: string): string {
    const labels: { [key: string]: string } = {
      ENERGY: 'Energía',
      HEALTH: 'Salud',
      HAPPINESS: 'Felicidad',
      STRESS: 'Estrés',
      INTELLIGENCE: 'Inteligencia',
      CHARISMA: 'Carisma',
      CREATIVITY: 'Creatividad',
      RESILIENCE: 'Resiliencia',
      FINANCES: 'Finanzas'
    };
    return labels[category] || category;
  }

  getRarityClass(rarity: string): string {
    const classes: Record<string, string> = {
      'COMMON': 'bg-gray-500 text-white',
      'RARE': 'bg-blue-500 text-white',
      'EPIC': 'bg-purple-500 text-white',
      'LEGENDARY': 'bg-orange-500 text-white',
      'MYTHIC': 'bg-red-500 text-white'
    };
    return classes[rarity] || 'bg-gray-500 text-white';
  }

  getRarityLabel(rarity: string): string {
    const labels: Record<string, string> = {
      'COMMON': 'Común',
      'RARE': 'Raro',
      'EPIC': 'Épico',
      'LEGENDARY': 'Legendario',
      'MYTHIC': 'Mítico'
    };
    return labels[rarity] || rarity;
  }

  getUsageTypeClass(usageType: string): string {
    const classes: Record<string, string> = {
      'CONSUMABLE': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
      'REUSABLE': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
      'EQUIPABLE': 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
      'SUBSCRIPTION': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
      'UPGRADE': 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
      'DECORATION': 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300'
    };
    return classes[usageType] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
  }

  getUsageTypeIcon(usageType: string): string {
    const icons: Record<string, string> = {
      'CONSUMABLE': 'inventory',
      'REUSABLE': 'autorenew',
      'EQUIPABLE': 'settings',
      'SUBSCRIPTION': 'subscriptions',
      'UPGRADE': 'upgrade',
      'DECORATION': 'brush'
    };
    return icons[usageType] || 'shopping_cart';
  }

  getUsageTypeLabel(usageType: string): string {
    const labels: Record<string, string> = {
      'CONSUMABLE': 'Consumible',
      'REUSABLE': 'Reutilizable',
      'EQUIPABLE': 'Equipable',
      'SUBSCRIPTION': 'Suscripción',
      'UPGRADE': 'Mejora',
      'DECORATION': 'Decoración'
    };
    return labels[usageType] || usageType;
  }

  getEffectIcon(category: string): string {
    const icons: Record<string, string> = {
      'ENERGY': 'bolt',
      'HEALTH': 'favorite',
      'HAPPINESS': 'sentiment_satisfied',
      'STRESS': 'psychology',
      'INTELLIGENCE': 'psychology',
      'CHARISMA': 'group',
      'CREATIVITY': 'palette',
      'RESILIENCE': 'shield',
      'FINANCES': 'payments'
    };
    return icons[category] || 'tune';
  }
}
