import { Injectable, signal } from '@angular/core';

/**
 * Shell-level UI state that more than one component has to agree on.
 *
 * It exists so the header and the WhatsApp bubble can coordinate without
 * importing each other: the header owns the mobile menu and writes this, the
 * bubble only reads it.
 */
@Injectable({ providedIn: 'root' })
export class UiStateService {
  /**
   * True while the mobile navigation overlay covers the viewport. The header
   * uses this as its own menu state too, so there is one source of truth
   * rather than a local copy that can drift out of step.
   */
  readonly mobileMenuOpen = signal(false);
}
