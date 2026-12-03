# Ukidd Barber en Railway

Ukidd Barber usa Flask, plantillas Jinja y Gunicorn. Reportes está en `/admin/reportes` y requiere una sesión de administrador. El entorno local usa SQLite y el contenedor usa PostgreSQL mediante `DATABASE_URL`. Gunicorn escucha en el puerto `PORT` y la aplicación usa la hora de Chile continental.

## Preparar el servicio

1. Inicia sesión en Railway y autoriza GitHub desde el panel. Crea un proyecto con un servicio PostgreSQL y verifica que tenga un volumen para persistir sus datos. [PostgreSQL en Railway](https://docs.railway.com/databases/postgresql)
2. Crea el servicio web con la rama de UkiddBarber que contenga estos cambios. Railway detecta el `Dockerfile` de la raíz. Configura `/` como *Healthcheck Path* para verificar también la conexión a la base de datos. [Dockerfiles en Railway](https://docs.railway.com/builds/dockerfiles) · [Inicio rápido](https://docs.railway.com/quick-start)
3. En *Variables* del servicio web configura lo siguiente. Introduce los secretos directamente en Railway.

   | Variable | Valor |
   | --- | --- |
   | `DATABASE_URL` | Referencia `${{Postgres.DATABASE_URL}}`. Sustituye `Postgres` por el nombre exacto de tu servicio de base de datos. |
   | `UKIDD_ADMIN_PASSWORD` | Contraseña del administrador. |
   | `UKIDD_SECRET_KEY` | Clave estable y aleatoria. Puedes generarla con `python -c "import secrets; print(secrets.token_hex(32))"` en tu terminal. |

## Recuperar datos de Render

Si necesitas conservar los datos anteriores, obtén un respaldo de la base PostgreSQL de Render e impórtalo en la base nueva antes del primer arranque del servicio web. Usa una base de destino vacía y conserva el respaldo en un lugar privado. Con credenciales suministradas localmente mediante la configuración de libpq, puedes exportar e importar así:

```sh
pg_dump --format=custom --no-owner --no-acl --file=ukiddbarber.dump --dbname=service=ukidd_render
pg_restore --exit-on-error --single-transaction --no-owner --no-acl --dbname=service=ukidd_railway ukiddbarber.dump
```

Los nombres `ukidd_render` y `ukidd_railway` son entradas del archivo local `pg_service.conf`. Si importas desde fuera de Railway, usa una conexión externa temporal y retírala al terminar. Compara los totales de `cliente`, `barbero`, `servicio`, `disponibilidad` y `reserva` en ambas bases. Si no hay respaldo recuperable, la aplicación puede iniciar una base vacía y cargar datos de demostración desde el administrador. [Conexión externa a PostgreSQL en Railway](https://docs.railway.com/databases/postgresql)

## Validar antes de cambiar el enlace

1. Despliega el servicio y genera su dominio HTTPS desde *Networking → Public Networking*. [Dominios en Railway](https://docs.railway.com/networking/domains/working-with-domains)
2. Abre la portada y `/reservar`. Comprueba que `/admin/reportes` redirija al inicio de sesión cuando el visitante no tiene sesión.
3. Entra como administrador, habilita un horario futuro, crea una reserva de prueba y verifica los informes. Cancela la reserva y comprueba que el informe refleje la cancelación y que el horario vuelva a estar libre.
4. Reinicia o redespliega el servicio web y comprueba que la reserva siga en PostgreSQL. Prueba el enlace desde un PC y un teléfono antes de reemplazar el enlace de la evaluación.

## Activar avisos por correo al barbero

1. Crea una clave con permisos de envío en Resend. Guarda la clave como variable privada `RESEND_API_KEY` en el servicio web de Railway.
2. Configura `UKIDD_EMAIL_FROM` como `Ukidd Barber <reservas@tu-dominio>` con un dominio verificado en Resend. Para probar con el correo de tu propia cuenta de Resend puedes usar `Ukidd Barber <onboarding@resend.dev>`. [Dominios de Resend](https://resend.com/docs/dashboard/domains/introduction)
3. En el administrador, abre **Barberos → Editar** y guarda el correo del barbero que recibirá avisos. Los barberos existentes conservan sus datos y pueden seguir recibiendo reservas aunque su correo esté vacío.
4. Confirma una reserva nueva para ese barbero y comprueba el mensaje en su buzón y en el registro de Resend.

El aviso aplica a reservas creadas desde la página pública o desde el panel de administración. Se intenta enviar después de confirmar la transacción. Si falta configuración o falla el envío, la reserva queda confirmada y el incidente se registra en los logs. Esta versión no envía correos por reprogramación ni cancelación.
