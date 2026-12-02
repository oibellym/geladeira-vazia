# Geladeira Vazia

Aplicativo mobile (SPA em JavaScript puro + Capacitor) desenvolvido para a disciplina de **Programação para Dispositivos Móveis** (FATEC Mogi das Cruzes — Prof. Rodrigo Faustino).

- **Tema:** 10 · Geladeira vazia
- **Pergunta que o app responde:** *"O que dá para cozinhar com esse ingrediente?"*
- **API pública:** [TheMealDB](https://www.themealdb.com/api.php)
- **Recurso nativo (Capacitor):** Câmera (`@capacitor/camera`)

## Como rodar

```bash
npm install
npm run dev
```

Para testar no celular Android via Capacitor:

```bash
npm run build
npx cap sync android
npx cap open android
```
