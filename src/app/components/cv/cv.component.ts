import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DataService } from '../../services/data.service';
import { EducationComponent } from '../education/education.component';
import { ExperienceComponent } from '../experience/experience.component';
import { SkillsComponent } from '../skills/skills.component';

type CVSection = 'education' | 'experience' | 'skills';

@Component({
  selector: 'app-cv',
  imports: [EducationComponent, ExperienceComponent, SkillsComponent],
  templateUrl: './cv.component.html',
  styleUrl: './cv.component.scss',
})
export class CvComponent {
  readonly profile = toSignal(inject(DataService).getProfile());

  // section active par défaut
  activeSection = signal<CVSection>('skills');

  // changer de section
  selectSection(section: CVSection): void {
    this.activeSection.set(section);
  }

  // Vérifier si une section est active
  isSectionActive(section: CVSection): boolean {
    return this.activeSection() === section;
  }
}
