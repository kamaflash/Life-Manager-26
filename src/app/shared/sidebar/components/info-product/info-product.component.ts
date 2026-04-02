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

  @Input() product: any = {
    name: 'Alquiler Estudio',
    description: 'Pequeño estudio en el centro de la ciudad.',
    price: 800,
    category: 'VIVIENDA',
    active: true,
    effects: [{ category: 'ENERGY', value: 5 }],
  };

  constructor(
    private userService: UserService,
    private baseService: BaseService,
  ) {}
  ngOnInit(): void {
    console.log('Producto:', this.product);
  }
  volver() {
    /* navegar atrás */
  }
  editarProducto(product: any) {
    /* editar */
  }
  solicitarProducto(product: any) {
    const url: string = `${endpoint}/buy/${this.userService.user?.persons?.id}/${product.id}/${product.pa}`;

    this.isLoading = true;
    this.baseService.postItem(url, product).subscribe({
      next: (response: any) => {
        console.log('Producto solicitado:', response);
        this.userService.pa! -= product.pa | 0;
        this.userService.reloadData();
        setTimeout(() => {
          this.isLoading = false;
          this.closed.emit(product);
        }, 3000);
      },
      error: (error: any) => {
        console.error('Error al solicitar producto:', error);
        this.isLoading = false;
      },
    });
  }
  getCategoryLabel(category: string): string {
    const labels: { [key: string]: string } = {
      business: 'Negocio',
      product: 'Producto',
      marketing: 'Marketing',
      sales: 'Ventas',
      development: 'Desarrollo',
      personal: 'Personal',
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
    switch (category) {
      case 'ENERGY':
        return 'Energía';
      case 'HAPPINESS':
        return 'Felicidad';
      case 'HEALTH':
        return 'Salud';
      case 'STRESS':
        return 'Estrés';
      case 'CHARISMA':
        return 'Carisma';
      case 'CREATIVITY':
        return 'Creatividad';
      case 'INTELLIGENCE':
        return 'Inteligencia';
      default:
        return category;
    }
  }
}
