# Vila da Paz

Jogo social de dedução para Android e Web — **Assassino, Detetive e Vítima**.
Flutter (app) + Node/TypeScript/Fastify/Socket.IO (servidor autoritativo).

A documentação completa de regras, narração, arte e arquitetura está em [`docs/`](docs/README.md).

## Estrutura

- `server/` — servidor autoritativo (salas, máquina de estados, regras, bots, Socket.IO)
- `app/` — aplicativo Flutter (Android e Web)
- `docs/` — planejamento, regras, narrações, prompts de imagem e arquitetura
- `tools/` — geradores de SVGs placeholder e do `AssetCatalog`

## Rodando o servidor

No Windows, basta dar duplo clique em `start_server.bat` na raiz do projeto (instala dependências se faltarem, compila, mostra o IP do PC na rede e sobe o servidor na porta 3000). Na primeira vez, aceite o UAC ou libere a porta 3000 no Firewall do Windows para redes privadas.

Ou manualmente:

```powershell
cd server
npm install
npm run dev      # desenvolvimento (tsx watch) em http://localhost:3000
npm test         # testes (vitest)
npm run sim      # simulação de balanceamento
npm run build; npm start
```

## Rodando o app

```powershell
cd app
flutter pub get
flutter run --dart-define=API_URL=http://<IP-DO-PC>:3000
```

Por padrão o app aponta para o servidor na nuvem: **`https://vila-da-paz.onrender.com`** (Render, plano free — pode dormir após 15 min sem uso e levar ~1 min para acordar; o app avisa "Acordando o servidor...").
O endereço pode ser alterado na tela inicial do app (ícone de servidor), inclusive para testar localmente: `http://localhost:3000` no navegador, `http://10.0.2.2:3000` no emulador Android ou `http://<IP-DO-PC>:3000` no celular na mesma rede Wi-Fi. O botão "Padrão" no diálogo volta para a nuvem.

### Deploy do servidor (Render)

- Serviço: `vila-da-paz` — https://dashboard.render.com/web/srv-dcltpfvlot8c738iamm0
- Repositório: https://github.com/wandersilva5/vila-da-paz (branch `master`, root directory `server`)
- Build: `npm install && npm run build` · Start: `npm start` · Health check: `/health`
- Deploys automáticos a cada push em `master`.

### Web

```powershell
cd app
flutter run -d chrome                 # desenvolvimento em http://localhost:<porta>
flutter build web --release --no-web-resources-cdn
# sirva app/build/web com qualquer servidor estático, ex.:
python -m http.server 8080 --directory build/web
# abra http://localhost:8080 (usa o servidor na nuvem por padrão; para usar o local:
# flutter build web --release --no-web-resources-cdn --dart-define=API_URL=http://localhost:3000)
```

## Gerando o APK release

Ambiente esperado (já configurado nesta máquina):

- `ANDROID_HOME=C:\Android` (SDK)
- JDK 17 em `C:\Users\<usuário>\jdks\jdk-17.0.21.1+2`, registrado via `flutter config --jdk-dir <caminho>`
- Keystore de release em `app/android/app/vila_da_paz.jks` e credenciais em `app/android/key.properties` (ambos fora do git; senha `viladapaz2026`)

```powershell
cd app
flutter build apk --release
# saída: app/build/app/outputs/flutter-apk/app-release.apk
```

## Arte final (opcional, substitui os SVGs placeholder)

```powershell
# gera PNGs em art_src/ usando o ComfyUI local (Z-Image Turbo, 8 steps)
node tools/generate_art.mjs [artKey ...] [--force]

# converte para WebP em app/assets/images/ (1080x1920 cenas, 768x1024 cartas, 256x256 avatares)
D:\ComfyUI_windows_portable\python_embeded\python.exe tools\convert_art.py

# regenera o AssetCatalog (prefere images/ quando existe)
dart run tools/gen_assets.dart
```

Ícone e splash são gerados a partir de `app/assets/svg/logo.svg`:

```powershell
powershell -File tools/make_launcher_icons.ps1
```

## Verificação

```powershell
cd server; npm test
cd app; flutter analyze; flutter test
```

