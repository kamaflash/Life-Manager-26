// table-config.service.ts
import { Injectable } from '@angular/core';
import { TableColumn, TableConfig } from '../../shared/table/table.component';

@Injectable({
  providedIn: 'root',
})
export class TableConfigService {
  // Configuración base que puedes reutilizar
  private baseConfig: Partial<TableConfig> = {
    viewMode: 'table',
    itemsPerPage: 50,
    showFilters: true,
    showSearch: true,
    showActions: true,
    selectable: true,
    stickyHeader: true,
  };

  // Mapeo para tu objeto de ejemplo
  getCourseColumns(): TableColumn[] {
    return [
      {
        key: 'name',
        label: 'Nombre',
        type: 'text',
        sortable: true,
        filterable: true,
        width: '200px',
      },
      {
        key: 'description',
        label: 'Descripción',
        type: 'text',
        width: '300px',
        hideInCardView: true,
      },
      {
        key: 'category',
        label: 'Categoría',
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '120px',
        render: (value) => {
          const categories: Record<string, string> = {
            technology: 'Tecnología',
            science: 'Ciencia',
            arts: 'Artes',
            business: 'Negocios',
          };
          return {
            label: categories[value] || value,
            type: 'primary',
          };
        },
      },
      // {
      //   key: 'difficulty',
      //   label: 'Dificultad',
      //   type: 'badge',
      //   sortable: true,
      //   filterable: true,
      //   width: '120px',
      //   render: (value) => {
      //     const colors: {[key: string]: string} = {
      //       'BASIC': 'success',
      //       'INTERMEDIATE': 'warning',
      //       'ADVANCED': 'danger'
      //     };
      //     return {
      //       label: value.charAt(0).toUpperCase() + value.slice(1).toLowerCase(),
      //       type: colors[value] || 'default'
      //     };
      //   }
      // },
      {
        key: 'minEducationLevel',
        label: 'Nivel Educativo',
        type: 'text',
        sortable: true,
        filterable: true,
        width: '150px',
        render: (value) => {
          const levels: Record<string, string> = {
            highschool: 'Secundaria',
            undergraduate: 'Pregrado',
            graduate: 'Posgrado',
          };
          return levels[value] || value;
        },
      },
      {
        key: 'durationHours',
        label: 'Duración (h)',
        type: 'number',
        sortable: true,
        width: '100px',
        align: 'center',
      },
      {
        key: 'cost',
        label: 'Costo (€)',
        type: 'number',
        sortable: true,
        width: '100px',
        align: 'center',
        render: (value) => `$${value.toFixed(2)}`,
      },
      {
        key: 'academicXpReward',
        label: 'XP Académico',
        type: 'number',
        sortable: true,
        width: '100px',
        align: 'center',
      },
      {
        key: 'skillsUnlocked',
        label: 'Habilidades',
        type: 'text',
        width: '200px',
        hideInCardView: false,
        render: (value) => {
          if (Array.isArray(value)) {
            return value
              .map((skill) =>
                skill
                  .split('_')
                  .map(
                    (word: any) => word.charAt(0).toUpperCase() + word.slice(1),
                  )
                  .join(' '),
              )
              .join(', ');
          }
          return value;
        },
      },
      // {
      //   key: 'repeatable',
      //   label: 'Repetible',
      //   type: 'boolean',
      //   sortable: true,
      //   filterable: true,
      //   width: '100px',
      //   align: 'center'
      // },
      // {
      //   key: 'active',
      //   label: 'Activo',
      //   type: 'boolean',
      //   sortable: true,
      //   filterable: true,
      //   width: '100px',
      //   align: 'center'
      // },
      // {
      //   key: 'lastPracticed',
      //   label: 'Última Práctica',
      //   type: 'date',
      //   sortable: true,
      //   width: '150px',
      //   render: (value) => {
      //     if (!value) return 'Nunca';
      //     return new Date(value).toLocaleDateString();
      //   }
      // },
      // {
      //   key: 'locked',
      //   label: 'Bloqueado',
      //   type: 'boolean',
      //   sortable: true,
      //   filterable: true,
      //   width: '100px',
      //   align: 'center',
      //   render: (value, row) => {
      //     // Ejemplo de renderizado condicional
      //     if (value === null) return '-';
      //     return value ? 'Sí' : 'No';
      //   }
      // }
    ];
  }

  // Configuración para cursos
  getCourseConfig(): TableConfig {
    return {
      ...this.baseConfig,
      viewMode: 'table',
    } as TableConfig;
  }

  // Método genérico para mapear cualquier objeto
  generateColumnsFromObject(
    obj: any,
    options?: {
      excludeKeys?: string[];
      customLabels?: Record<string, string>;
      customTypes?: Record<string, TableColumn['type']>;
      customWidths?: Record<string, string>;
    },
  ): TableColumn[] {
    const {
      excludeKeys = [],
      customLabels = {},
      customTypes = {},
      customWidths = {},
    } = options || {};

    const columns: TableColumn[] = [];

    Object.keys(obj).forEach((key) => {
      if (excludeKeys.includes(key)) return;

      const value = obj[key];
      let type: TableColumn['type'] = 'text';
      let width = '150px';
      let sortable = true;
      const filterable = true;

      // Determinar tipo basado en el valor
      if (typeof value === 'number') {
        type = 'number';
        width = '100px';
      } else if (typeof value === 'boolean') {
        type = 'boolean';
        width = '100px';
      } else if (
        value instanceof Date ||
        (typeof value === 'string' && !isNaN(Date.parse(value)))
      ) {
        type = 'date';
        width = '150px';
      } else if (Array.isArray(value)) {
        type = 'text';
        width = '200px';
        sortable = false;
      } else if (
        key.toLowerCase().includes('status') ||
        key.toLowerCase().includes('state')
      ) {
        type = 'status';
        width = '120px';
      }

      // Sobrescribir con configuraciones personalizadas
      if (customTypes[key]) type = customTypes[key];
      if (customWidths[key]) width = customWidths[key];

      // Crear label
      const label =
        customLabels[key] ||
        key
          .replace(/([A-Z])/g, ' $1')
          .replace(/^./, (str) => str.toUpperCase())
          .replace(/_/g, ' ');

      columns.push({
        key,
        label,
        type,
        width,
        sortable,
        filterable: filterable && type !== 'text' && !Array.isArray(value),
        align: 'center',
        render: this.getDefaultRenderer(key, type),
      });
    });

    return columns;
  }

  private getDefaultRenderer(key: string, type: TableColumn['type']) {
    switch (type) {
      case 'date':
        return (value: any) => {
          if (!value) return '-';
          try {
            return new Date(value).toLocaleDateString();
          } catch {
            return value;
          }
        };
      case 'number':
        return (value: any) => {
          if (value === null || value === undefined) return '-';
          if (key.toLowerCase().includes('cost')) {
            return `$${parseFloat(value).toFixed(2)}`;
          }
          return new Intl.NumberFormat().format(value);
        };
      case 'boolean':
        return (value: any) => {
          if (value === null || value === undefined) return '-';
          return value ? 'Sí' : 'No';
        };
      default:
        return undefined;
    }
  }
}
