# Publicar en Google Play (Android)

La publicación es automática mediante un **EAS Workflow** que se dispara al
empujar un **tag de versión** (`v*`). Un push normal a `master` **no** publica
nada.

## Requisitos (una sola vez)

1. **Repositorio vinculado en Expo** — indispensable para que los eventos de
   GitHub (tags incluidos) lleguen a EAS:
   *Expo dashboard → Project settings → GitHub → Connect repository* e instalar
   la GitHub App sobre `LORENZENSYSTEMS/qronos`.
2. **Cuenta de servicio de Play** cargada en EAS:
   *Project → Credentials → Android → `com.sebas.qronos` → Google service account
   key*. Ya está configurada (`expodev@qronnosapp.iam.gserviceaccount.com`).
3. **Perfil `submit.production`** en `eas.json` apuntando al track `production`
   con `releaseStatus: "completed"`. Ya está configurado.

## Cómo publicar una versión

```bash
# 1. Subir la versión en app.config.js (version). El versionCode lo
#    incrementa EAS automáticamente (appVersionSource: remote).
#    Ej: version: '1.2.0' -> '1.2.1'

# 2. Commit y push a master (esto NO publica)
git add -A
git commit -m "chore: release 1.2.1"
git push origin master

# 3. Crear y empujar el tag -> dispara build + submit a Play
git tag v1.2.1
git push origin v1.2.1
```

El workflow `.eas/workflows/release-android.yml` hace:

1. `build` con perfil `production` (AAB, versionCode autoincrementado).
2. `submit` con perfil `production` → track **producción**, status `completed`.

Seguimiento: `https://expo.dev/accounts/qronos/projects/qronos/workflows`

> Los tags que terminen en `-preview` están excluidos del trigger.

## Ejecución manual

Sin esperar a un tag:

```bash
eas workflow:run .eas/workflows/release-android.yml
# o sobre un commit concreto:
eas workflow:run .eas/workflows/release-android.yml \
  --git-branch master \
  --git-commit-hash <sha-completo>
```

## Verificar la publicación

```bash
eas build:list --platform android --limit 5
eas submission:list --platform android --limit 5
```

O directamente en **Play Console → Producción**: la nueva versión aparece como
*En revisión* hasta que Google la aprueba (normalmente horas; puede tardar días).

## Notas y problemas conocidos

- **La revisión de Google es obligatoria.** El submit deja la release en Play;
  que esté disponible para los usuarios depende de la revisión.
- **Un solo *edit* activo por app.** La API de Play solo permite un edit abierto
  a la vez. No ejecutes scripts que creen edits de `androidpublisher` mientras
  corre un submit; el workflow fallaría con
  `This edit has expired, please create a new Edit`.
- **No usar `[eas skip]` en el commit del tag** si quieres que se publique.
- Si el workflow falla en `submit`, se puede reintentar sin recompilar:
  ```bash
  eas submit --platform android --profile production --id <build-id>
  ```
- El versionCode nunca debe retroceder: con `appVersionSource: remote` EAS lo
  gestiona, no lo edites a mano.
