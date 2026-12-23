/* Tailwind CDN tokens. Colours map to the CSS variables in assets/css/style.css (light in :root, dark in html.dark),
   so a buyer rebrands the theme by changing a few values there. */
tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)', surface: 'var(--surface)', 'surface-2': 'var(--surface-2)',
        ink: 'var(--text)', muted: 'var(--muted)', line: 'var(--border)',
        primary: 'var(--primary)', accent: 'var(--accent)', mint: 'var(--mint)', danger: 'var(--danger)'
      },
      fontFamily: {
        display: ['Outfit', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"DM Mono"', 'ui-monospace', 'monospace']
      },
      borderRadius: { frame: '10px', card: '12px' },
      boxShadow: { soft: 'var(--shadow)', lift: 'var(--shadow-lg)' }
    }
  }
};
