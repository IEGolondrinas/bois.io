# Privacidad y publicación

## Modelo de exposición

BOIS.IO es una aplicación que se ejecuta en el navegador. Todo archivo que el navegador descarga para mostrar el juego —HTML, JavaScript, CSS, imágenes, audio y datos— puede ser inspeccionado por quien tenga acceso a la aplicación.

Por tanto:

- Un repositorio público expone su código fuente y los textos incluidos en él.
- Un repositorio privado restringe el acceso al código del repositorio, pero no oculta los recursos que se sirven públicamente al navegador.
- Ocultar herramientas de desarrollo de la interfaz no es un control de seguridad.
- No incluyas secretos, contraseñas, tokens ni claves privadas en el cliente.

## Antes de publicar o compartir una compilación

- [ ] Revisar el guion, los nombres, las fechas y los diálogos para confirmar que las personas mencionadas aceptan esa exposición.
- [ ] Sustituir por seudónimos los datos de terceros que no deban hacerse públicos.
- [ ] Revisar fotos, capturas, nombres de archivos y metadatos de imágenes.
- [ ] No subir copias de seguridad de jugadores ni exportaciones de localStorage.
- [ ] Confirmar que el contenido de dist/ no incorpora datos privados que no aparezcan en las fuentes.
- [ ] Probar la compilación sin herramientas de desarrollo y sin datos locales previos.
- [ ] Revisar los permisos y la visibilidad del repositorio antes de compartir el enlace.

## Datos guardados en el navegador

El progreso, las fotografías del álbum y otras preferencias se guardan en localStorage del navegador. No se envían a un servidor mediante el mecanismo de guardado descrito en el README, pero pueden quedar expuestos si alguien usa el mismo perfil del navegador o si se comparte el archivo de copia de seguridad.

Trata los archivos de copia de seguridad como datos personales: guárdalos localmente y no los publiques en el repositorio.

## Límite importante

No existe una forma fiable de ocultar texto o imágenes a quien recibe esos recursos en su navegador. Si un elemento debe permanecer confidencial, no debe incluirse en la compilación pública. Para contenido privado se necesita un diseño distinto, con autorización del lado del servidor; mover el texto a otro archivo JavaScript no lo protege.
