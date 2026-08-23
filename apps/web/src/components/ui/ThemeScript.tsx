export const THEME_STORAGE_KEY = 'cv-theme';

/**
 * Выполняется до первой отрисовки, поэтому тема не мигает.
 *
 * Здесь же выставляется data-reveal-ready: без него анимация появления
 * включалась бы после гидратации, и контент успел бы моргнуть «показали →
 * спрятали → показали». Заодно это честный fallback: если JS выключен, флаг
 * не появится и весь текст останется видимым.
 */
const SCRIPT = `(function(){
  var root = document.documentElement;
  try {
    var stored = localStorage.getItem('${THEME_STORAGE_KEY}');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = stored === 'night' || stored === 'day' ? stored : (prefersDark ? 'night' : 'day');
  } catch (e) {
    root.dataset.theme = 'day';
  }
  try {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.setAttribute('data-reveal-ready', 'true');
    }
  } catch (e) {}
})();`;

export function ThemeScript() {
  return <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
