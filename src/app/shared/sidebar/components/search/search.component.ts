import { Component, OnInit, SimpleChanges } from '@angular/core';
import {
  TableAction,
  TableColumn,
  TableConfig,
  TableComponent,
} from '../../../table/table.component';
import { UserService } from '../../../../models/services/users/users.service';
import { BaseService } from '../../../../models/services/base/base-service.service';
import { environment } from '../../../../../enviroments/environment';
import { TableConfigService } from '../../../../models/services/table-config.service';
import { ModalComponent } from '../../../modal/modal.component';
import { CourseCardComponent } from '../info-modal/course-card/course-card.component';
import { CharacterTrainingDto, Course } from '../../../../core/interfaces';
import { SpinnerComponent } from '../../../spinner/spinner.component';
import { SnackbarComponent } from '../../../snackbar/snackbar.component';
import { Character } from '../../../../models/entities/character.entity';

const endpoint = environment.baseUrlSpring;

@Component({
  selector: 'app-search',
  imports: [
    TableComponent,
    ModalComponent,
    CourseCardComponent,
    SpinnerComponent,
    SnackbarComponent,
  ],
  templateUrl: './search.component.html',
  styleUrl: './search.component.scss',
})
export class SearchComponent implements OnInit {
  columns: TableColumn[] = [];
  courses: any = []; // Un solo array para los datos
  actions: TableAction[] = [];
  config: TableConfig;
  loading = false;
  isLoading = false;
  showModal = false;
  showSaveNotification = false;
  row: any = {};
  account!: any
  constructor(
    private userService: UserService,
    private baseService: BaseService,
    private tableConfig: TableConfigService,
  ) {
    this.config = {
      viewMode: 'table',
      itemsPerPage: 50,
      showFilters: true,
      showSearch: true,
      showActions: true,
      selectable: true,
      stickyHeader: true,
    };
  }

  ngOnInit() {
    this.loadCourses();
    this.account = this.userService.user?.persons.accounts[0];
  }

  loadCourses() {
    this.loading = true;
    const url =
      endpoint +
      'trainer/character/' +
      this.userService.user?.persons.id +
      '/available';

    this.baseService.getItems(url).subscribe({
      next: (resp: any) => {
        this.courses = resp || [];

        // Configurar columnas basadas en los datos recibidos
        if (this.courses.length > 0) {
          // Generar columnas automáticamente desde el primer objeto
          this.columns = this.generateColumnsFromCourse(this.courses[0]);
        } else {
          // Usar columnas predefinidas si no hay datos
          this.columns = this.tableConfig.getCourseColumns();
        }

        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading courses:', error);
        this.loading = false;
        this.courses = [];
        this.columns = this.tableConfig.getCourseColumns(); // Columnas por defecto
      },
    });
  }

  // Método para generar columnas dinámicamente desde un curso
  private generateColumnsFromCourse(course: any): TableColumn[] {
    // Devuelve EXACTAMENTE estas columnas, sin filtrar por propiedades del objeto
    return [
      {
        key: 'name',
        label: 'Nombre',
        type: 'text',
        sortable: true,
        filterable: true,
        width: '200px',
        align: 'left',
      },
      {
        key: 'description',
        label: 'Descripción',
        type: 'text',
        width: '300px',
        hideInCardView: true,
        align: 'left',
      },
      {
        key: 'category',
        label: 'Categoría',
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'left',
        render: (value) => {
          const categories: { [key: string]: string } = {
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
      {
        key: 'difficulty',
        label: 'Dificultad',
        type: 'badge',
        sortable: true,
        filterable: true,
        align: 'left',
        width: '120px',
        render: (value) => {
          const colors: { [key: string]: string } = {
            BASIC: 'success',
            INTERMEDIATE: 'warning',
            ADVANCED: 'danger',
          };
          return {
            label: value
              ? value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
              : 'N/A',
            type: colors[value] || 'default',
          };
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
        render: (value) =>
          value ? `$${parseFloat(value).toFixed(2)}` : 'Gratis',
      },
      {
        key: 'active',
        label: 'Activo',
        type: 'boolean',
        sortable: true,
        filterable: true,
        width: '100px',
        align: 'center',
      },
    ];
  }

  // Event handlers
  onRowClick(row: any) {
    this.row = row;
    console.log('Fila clickeada:', row);
    this.showModal = true;
  }

  onActionClick(event: { action: TableAction; row: any }) {
    console.log('Acción:', event.action.id, 'en fila:', event.row);

    switch (event.action.id) {
      case 'edit':
        this.editCourse(event.row);
        break;
      case 'delete':
        this.deleteCourse(event.row);
        break;
      case 'enroll':
        this.enrollCourse(event.row);
        break;
    }
  }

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

  editCourse(course: any) {
    // Lógica para editar curso
    console.log('Editando curso:', course);
  }

  deleteCourse(course: any) {
    // Lógica para eliminar curso
    console.log('Eliminando curso:', course);
  }

  enrollCourse(course: any) {
    // Lógica para inscribir en curso
    console.log('Inscribiendo en curso:', course);
  }

  // Método para recargar datos
  refreshData() {
    this.loadCourses();
  }

  subscribe(event: any) {
    this.isLoading = true;
    const url = endpoint + 'trainer/subscribe';

    const entity: CharacterTrainingDto = this.mapToCharacterTraining(
      this.userService.user?.persons?.id,
      event,
    );
    this.baseService.postItem(url, entity).subscribe((resp: any) => {
      this.loadCourses();
      setTimeout(() => {
        this.isLoading = false;
        this.showSaveNotification = true;
        this.showModal = false;
      }, 3000);
    });
  }

  mapToCharacterTraining(
    characterId: number,
    training: Course,
  ): CharacterTrainingDto {
    return {
      id: null, // se genera luego en backend si hace falta
      characterId: characterId,
      trainingId: training.id,
      trainingName: training.name,
      trainingType: training.type, // puedes hacer conversión si es necesario
      trainingDifficulty: training.difficulty,
      status: 'AVAILABLE', // estado inicial
      progress: 0,
      investedHours: 0,
      startedAt: null,
      finishedAt: null,
      academicXpGained: null,
      applied: false,
    };
  }

  setLoanding(event: any) {
    this.loading = event;
  }
}
