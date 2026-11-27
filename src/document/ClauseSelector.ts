import type { TemplateVersion } from './TemplateVersion';
import type { Answers, Clause } from './types';

export class ClauseSelector {
  constructor(private readonly template: TemplateVersion) {}

  select(answers: Answers): Clause[] {
    return this.template.clauses.filter((clause) => clause.when?.(answers) ?? true);
  }
}
