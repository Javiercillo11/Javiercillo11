# Instalación — Batman GitHub Profile

## 1. Crea el repositorio de perfil
Crea un repositorio **público** llamado exactamente igual que tu usuario de GitHub (por ejemplo, `cloak` si tu usuario fuese `cloak`). Sube el contenido de este paquete a la raíz.

## 2. Personaliza los marcadores
Busca y reemplaza en todos los archivos:
- `Javiercillo11` → tu usuario real de GitHub.
- `fjsanchezv2001@gmail.com` → correo que quieras publicar.
- `francisco-javier-sanchez-vargas-12507a22` → tu identificador de LinkedIn.
- `Angular-API-RM`, `tea-minder`, `Pokemon-API` → nombres reales de repositorios.
- `YOUR_CURRENT_PROJECT`, `YOUR_CURRENT_TECH`, `YOUR_GOAL`, `ADD_A_FUN_FACT` → información real.

Edita también el nombre/codename `CLOAK` si quieres otro texto. Cambia las tecnologías del README por las que realmente dominas.

## 3. Activa la serpiente
En GitHub, abre **Settings → Actions → General → Workflow permissions** y permite que los workflows tengan permisos de lectura y escritura si tu organización lo requiere. El workflow ya declara `contents: write`.
Después abre **Actions → Generate contribution snake → Run workflow**. La primera ejecución publica la rama `output`; puede tardar un poco. Si el repositorio tiene Actions deshabilitado, actívalo.

## 4. Publica el portfolio 3D con GitHub Pages
En el repositorio, abre **Settings → Pages**:
- Source: **Deploy from a branch**
- Branch: `main`
- Folder: `/docs`
- Save

La web quedará normalmente en `https://TU_USUARIO.github.io/TU_REPOSITORIO/`. Si el repositorio es el repositorio especial de perfil (`TU_USUARIO/TU_USUARIO`), será `https://TU_USUARIO.github.io/TU_USUARIO/` (solo un repo llamado `TU_USUARIO.github.io` se publica en la raíz).

Si prefieres usar GitHub Actions para Pages, configura un workflow de Pages; esta plantilla usa el método compatible de publicar desde la carpeta `/docs`.

## 5. Qué es interactivo y qué no
- El README de GitHub admite Markdown e imágenes/SVG remotos, pero **no ejecuta JavaScript, no permite iframes arbitrarios y no aloja una terminal real**.
- La terminal de `portfolio/` es una simulación visual segura: solo responde a comandos predefinidos y no ejecuta comandos del servidor.
- La escena 3D usa Three.js desde un CDN; requiere conexión a Internet y un navegador compatible con WebGL.
- Las tarjetas de estadísticas dependen de servicios externos y sus límites/disponibilidad pueden cambiar.
- La serpiente se genera por GitHub Actions y aparece cuando la rama `output` existe.

## 6. Comprueba antes de compartir
- Revisa que los enlaces de proyectos y redes sean tuyos.
- No publiques claves API, tokens, contraseñas ni datos privados.
- Comprueba la página en móvil y escritorio.
- Si los gráficos de estadísticas fallan, el perfil sigue funcionando; son servicios externos.
