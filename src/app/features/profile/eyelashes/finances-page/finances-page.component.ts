import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { Character, Transaction } from '../../../../core/interfaces';
import { environment } from '../../../../../enviroments/environment';
import { BaseService } from '../../../../models/services/base/base-service.service';
import {
  TableAction,
  TableColumn,
  TableComponent,
  TableConfig,
} from '../../../../shared/table/table.component';
import { UserService } from '../../../../models/services/users/users.service';
import { TableConfigService } from '../../../../models/services/table-config.service';
import { TranslatePipe } from '../../../../core/pipes/translate.pipe';
import { I18nService } from '../../../../core/services/i18n.service';
const endpoint = environment.baseUrlSpring + 'transactions/';

@Component({
  selector: 'app-finances-page',
  imports: [CommonModule, TableComponent, TranslatePipe],
  templateUrl: './finances-page.component.html',
  styleUrl: './finances-page.component.scss',
})
export class FinancesPageComponent implements OnInit {
  @Input() character!: Character;
  columns: TableColumn[] = [];
  actions: TableAction[] = [];
  config: TableConfig;
  transactions: any[] = [];

  totalItems = 0;
  pageSelect = 0;
  financialSummary = {
    totalBalance: 0,
    totalMonthlyIncome: 0,
    totalMonthlyExpenses: 0,
    netMonthlyBalance: 0,
    totalSavings: 0,
    totalDebt: 0,
    accountsCount: 0,
  };
  Math = Math;
  incomes = 0;
  expenses = 0;
  balance = 0;
  isTransactionsExpanded = false;
  loading = false;
  isLoading = false;
  showModal = false;
  showSaveNotification = false;
  row: any = {};

  constructor(
    private userService: UserService,
    private baseService: BaseService,
    private tableConfig: TableConfigService,
    private i18nService: I18nService,
  ) {
    this.config = {
      viewMode: 'table',
      itemsPerPage: 50,
      showFilters: true,
      showSearch: true,
      showActions: true,
      selectable: false,
      stickyHeader: true,
    };
  }
  ngOnInit(): void {
    this.getTransactions();
  }
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  getTransactionsForAccount(accountId: number): any[] {
    const account = this.character.accounts.find((acc) => acc.id === accountId);
    return account ? account.transactions || [] : [];
  }

  getTransactions() {
    const url: string = endpoint + '/full/' + this.character.accounts[0].id;
    this.baseService.getItems(url).subscribe({
      next: (resp: any) => {
        this.transactions = resp.trasactions;
        this.balance = resp.balance;
        this.incomes = resp.incomes;
        this.expenses = resp.expenses;
        this.columns = this.generateColumnsFromCourseSearch(this.transactions);
      },
      error: (error) => {},
    });
  }

  toggleTransactions() {
    this.isTransactionsExpanded = !this.isTransactionsExpanded;
  }

  onRowClick(row: any) {
    const url: string = endpoint + 'formations/' + row.trainingId;
    console.log(url);
    this.baseService.getItems(url).subscribe((resp: any) => {
      this.row = resp;
      this.showModal = true;
    });
  }

  onActionClick(event: { action: TableAction; row: any }) {}
  onLoadMore() {
    console.log('Cargando más datos...');
    // Implementar paginación si es necesario
  }
  onSelectionChange(selectedRows: any[]) {
    console.log('Filas seleccionadas:', selectedRows.length);
  }
  onBulkAction(selectedIds: any[]) {
    console.log('Acción masiva en:', selectedIds);
  }
  onPlusData(selectedIds: any) {
    console.log('Acción masiva en:', selectedIds);
  }
  loadCoursesJobs(page = 0): void {}
  private generateColumnsFromCourseSearch(course: any): TableColumn[] {
    return [
      {
        key: 'description',
        label: this.i18nService.translate('profile.description'),
        type: 'text',
        sortable: true,
        filterable: true,
        width: '200px',
        align: 'left',
        render: (value: string, row: any) => {
          // Mapa de palabras clave a iconos de Material Icons
          const iconMap: Record<string, string> = {
            // Vivienda
            habitacion: 'bed',
            habitación: 'bed',
            cama: 'bed',
            alquiler: 'home',
            renta: 'home',
            hipoteca: 'home',

            // Compras
            supermercado: 'shopping_cart',
            compra: 'shopping_cart',
            mercado: 'shopping_cart',

            // Comida
            restaurante: 'restaurant',
            comida: 'restaurant',
            cena: 'restaurant',
            almuerzo: 'restaurant',
            desayuno: 'restaurant',
            // Nuevas entradas
            alimentación: 'restaurant',
            'formación profesional': 'school',
            bachillerato: 'school',

            // Transporte
            gasolina: 'local_gas_station',
            combustible: 'local_gas_station',
            transporte: 'directions_bus',
            bus: 'directions_bus',
            autobús: 'directions_bus',
            metro: 'directions_subway',
            taxi: 'local_taxi',
            uber: 'local_taxi',

            // Salud
            gym: 'fitness_center',
            deporte: 'sports_soccer',
            salud: 'local_hospital',
            médico: 'local_hospital',
            farmacia: 'local_pharmacy',

            // Educación
            escuela: 'school',
            universidad: 'school',
            curso: 'school',
            libros: 'menu_book',

            // Servicios
            internet: 'wifi',
            teléfono: 'phone',
            móvil: 'smartphone',
            electricidad: 'bolt',
            agua: 'water_drop',
            gas: 'local_fire_department',

            // Ingresos
            salario: 'payments',
            nómina: 'payments',
            sueldo: 'payments',
            bonus: 'redeem',
            bono: 'redeem',
            // Ayuda
            ayuda: 'payments',
          };

          // Buscar coincidencia en la descripción (minúsculas)
          const lowerDesc = value.toLowerCase();
          let icon = 'receipt'; // icono por defecto

          for (const [keyword, iconName] of Object.entries(iconMap)) {
            if (lowerDesc.includes(keyword)) {
              icon = iconName;
              break;
            }
          }

          // Devolver HTML con el icono y el texto
          return `<span class="material-icons" style="font-size: 16px; margin-right: 4px; vertical-align: middle;">${icon}</span> <span>${value}</span>`;
        },
      },
      {
        key: 'amount',
        label: this.i18nService.translate('profile.amount'),
        type: 'number',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'left',
        render: (value: any, row: any) => {
          // Formato con símbolo €
          return typeof value === 'number' ? value.toFixed(2) + ' €' : value;
        },
      },
      {
        key: 'type',
        label: this.i18nService.translate('profile.type'),
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'left',
        render: (value, row) => {
          let badgeClass = 'default';
          let badgeText = row?.type || value;
          if (row?.type === 'INCOME') {
            badgeClass = 'income';
            badgeText = this.i18nService.translate('profile.income');
          } else if (row?.type === 'EXPENSE') {
            badgeClass = 'expense';
            badgeText = this.i18nService.translate('profile.expense');
          }
          return { text: badgeText, class: badgeClass };
        },
      },
      {
        key: 'executedAt',
        label: this.i18nService.translate('profile.date'),
        type: 'date',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'left',
        render: (value: any, row: any) => {
          // Formato deseado (ej: dd/mm/yyyy)
          if (!value) return '-';
          const date = new Date(value);
          return date.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          });
        },
      },
    ];
  }
}
