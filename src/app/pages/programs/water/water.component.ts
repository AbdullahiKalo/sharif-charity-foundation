import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { SeoService } from '../../../core/services/seo.service';
import {
  ProgramPageComponent,
  ProgramPageConfig,
} from '../../../shared/components/program-page.component';

@Component({
  selector: 'app-water',
  standalone: true,
  imports: [ProgramPageComponent],
  template: `<app-program-page [config]="config" />`,
})
export class WaterComponent implements OnInit {
  private readonly seo = inject(SeoService);
  private readonly seoDestroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.seo.apply('seo.water.title', 'seo.water.description', this.seoDestroyRef);
  }

  readonly config: ProgramPageConfig = {
    headingKey: 'programs.water.title',
    subheadingKey: 'programs.water.subheading',
    photoLabelKey: 'programs.water.photoLabel',
    photoIcon: 'building',
    aboutHeadingKey: 'programs.water.aboutHeading',
    aboutParagraphKeys: [
      'programs.water.aboutOne',
      'programs.water.aboutTwo',
      'programs.water.aboutThree',
    ],
    stepsHeadingKey: 'programs.water.stepsHeading',
    steps: [
      {
        titleKey: 'programs.water.steps.assessment.title',
        descriptionKey: 'programs.water.steps.assessment.description',
      },
      {
        titleKey: 'programs.water.steps.construction.title',
        descriptionKey: 'programs.water.steps.construction.description',
      },
      {
        titleKey: 'programs.water.steps.handover.title',
        descriptionKey: 'programs.water.steps.handover.description',
      },
      {
        titleKey: 'programs.water.steps.care.title',
        descriptionKey: 'programs.water.steps.care.description',
      },
    ],
    impactHeadingKey: 'programs.water.impactHeading',
    // Every figure is an em dash until the field counts are confirmed. A null
    // suffix keeps the gold mark off a placeholder, so "—+" can never render.
    stats: [
      {
        valueKey: 'programs.water.stats.wells.value',
        labelKey: 'programs.water.stats.wells.label',
        suffix: null,
      },
      {
        valueKey: 'programs.water.stats.villages.value',
        labelKey: 'programs.water.stats.villages.label',
        suffix: null,
      },
      {
        valueKey: 'programs.water.stats.people.value',
        labelKey: 'programs.water.stats.people.label',
        suffix: null,
      },
      {
        valueKey: 'programs.water.stats.maintenance.value',
        labelKey: 'programs.water.stats.maintenance.label',
        suffix: null,
      },
    ],
    ctaHeadingKey: 'programs.water.ctaHeading',
    ctaDescriptionKey: 'programs.water.ctaDescription',
  };
}
