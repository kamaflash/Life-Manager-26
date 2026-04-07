import { Component, OnInit } from '@angular/core';
import { CourseCardComponent } from "../../../components/info-modal/course-card/course-card.component";
import { ActivatedRoute } from '@angular/router';
import { BaseService } from '../../../../../models/services/base/base-service.service';
import { UserService } from '../../../../../models/services/users/users.service';
import { environment } from '../../../../../../enviroments/environment';
import { CommonModule } from '@angular/common';
import { SnackbarComponent } from "../../../../snackbar/snackbar.component";
const endpoint = environment.baseUrlSpring;

@Component({
  selector: 'app-formationid',
  imports: [CommonModule, SnackbarComponent],
  templateUrl: './formationid.component.html',
  styleUrl: './formationid.component.scss'
})
export class FormationidComponent implements OnInit {

  formation: any;
  isBalance = false;
  isEnrolled = false;
  isLoading = false
  showSaveNotification = false;
  snack: any = {
    message: '',
    title: '',}
  constructor(
      private route: ActivatedRoute,
      private baseService: BaseService,
      private userService: UserService,
  ) { }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    const character = this.userService.user?.persons;
    const url: string = `${endpoint}formations/${id}/${character?.id}`;
    this.baseService.getItems(url).subscribe(
      (response:any) => {
        console.log('Detalles de la formación:', response);
        this.formation = response.formation;
        this.isEnrolled = response.isEnrolled;
        if(response.formation.cost > character.accounts[0].balance) {
          this.isBalance = true;
        }
      },
      (error) => {
        console.error('Error al obtener detalles de la formación:', error);
      }
    );
  }
  subscribeCourse(event: any) {

    const url = endpoint + 'trainer/subscribe/' + this.userService.user?.persons?.id;
    this.isLoading = true;
    const payload = this.mapEventToTrainingProgress(event, this.userService.user?.persons?.id);
    this.baseService.postItem(url, payload).subscribe((resp: any) => {
      // this.refreshDataCourse();
      setTimeout(() => {
        this.isEnrolled = true;
        this.userService.reloadData();
        this.snack.message = 'Te has inscrito en el curso: ' + this.formation.name;
        this.snack.title = 'Inscripción exitosa';
        this.isLoading = false;
        this.showSaveNotification = true;
      }, 3000);
      this.showSaveNotification  = false;
    });
  }

  mapEventToTrainingProgress(event: any, characterId: number) {
  return {
    // IDS
    characterId: characterId,
    trainingId: event.id,

    // INFO FRONT
    trainingName: event.name,
    trainingType: event.type,
    trainingDifficulty: event.difficulty,

    // PROGRESO (estado inicial)
    status: 'AVAILABLE',
    progress: 0,
    investedHours: 0,

    // FECHAS
    startedAt: null,
    finishedAt: null,

    // RESULTADO
    academicXpGained: 0,
    applied: false
  };
}
goBack() {
  window.history.back();
}

}
