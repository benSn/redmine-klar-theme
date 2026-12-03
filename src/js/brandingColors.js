// =============================================================================
// Farben aus dem Plugin redmine-branding (Administration → Branding)
//
// Das Plugin schreibt Primärfarbe und Tracker-Farben als CSS-Variablen in
// den Kopf und bringt eine Grunddarstellung für Themes ohne eigene
// Unterstützung mit. Klar verwendet die Variablen selbst (variables/_colors.scss,
// components/_badges.scss) und schaltet die Grunddarstellung über
// data-branding-colors="theme" an <html> ab.
// =============================================================================

// Sofort aufrufen (nicht erst bei DOMContentLoaded), damit die Regeln des
// Plugins von Anfang an nicht greifen
export function claimBrandingColors() {
  document.documentElement.setAttribute('data-branding-colors', 'theme');
}
