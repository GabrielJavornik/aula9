const PROFILE_KEY = 'perfilNomeCompleto';

const nameInput = document.querySelector('#perfilNome');
const nameError = document.querySelector('#perfilErro');
const greeting = document.querySelector('#saudacao');
const saveButton = document.querySelector('#salvarPerfil');

const locationText = document.querySelector('#localizacaoTexto');
const notificationText = document.querySelector('#notificacaoTexto');
const fullscreenText = document.querySelector('#telaCheiaTexto');
const batteryText = document.querySelector('#bateriaTexto');

function getSavedName() {
  return localStorage.getItem(PROFILE_KEY) || sessionStorage.getItem(PROFILE_KEY) || '';
}

function updateGreeting(name) {
  greeting.textContent = name
    ? `Ola, ${name}, seja bem vindo.`
    : 'Meu Perfil';
}

function validateFullName(name) {
  return name.trim().split(/\s+/).filter(Boolean).length >= 2;
}

saveButton.addEventListener('click', () => {
  const name = nameInput.value.trim();
  nameError.textContent = '';

  if (!validateFullName(name)) {
    nameError.textContent = 'Informe nome e sobrenome.';
    return;
  }

  localStorage.setItem(PROFILE_KEY, name);
  sessionStorage.setItem(PROFILE_KEY, name);
  updateGreeting(name);
});

document.querySelector('#buscarLocalizacao').addEventListener('click', () => {
  if (!navigator.geolocation) {
    locationText.textContent = 'Geolocation API nao esta disponivel neste navegador.';
    return;
  }

  locationText.textContent = 'Buscando localizacao...';

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const latitude = position.coords.latitude.toFixed(6);
      const longitude = position.coords.longitude.toFixed(6);
      locationText.textContent = `Latitude: ${latitude} | Longitude: ${longitude}`;
    },
    () => {
      locationText.textContent = 'Nao foi possivel obter a localizacao.';
    },
    {
      enableHighAccuracy: true,
      timeout: 10000
    }
  );
});

document.querySelector('#enviarNotificacao').addEventListener('click', async () => {
  if (!('Notification' in window)) {
    notificationText.textContent = 'Notifications API nao esta disponivel neste navegador.';
    return;
  }

  const permission = Notification.permission === 'default'
    ? await Notification.requestPermission()
    : Notification.permission;

  if (permission !== 'granted') {
    notificationText.textContent = 'Permissao de notificacao nao concedida.';
    return;
  }

  const name = getSavedName() || 'usuario';
  new Notification('Bem-vindo ao Meu Perfil', {
    body: `Ola, ${name}. Seu perfil esta pronto.`
  });
  notificationText.textContent = 'Notificacao enviada.';
});

document.querySelector('#alternarTelaCheia').addEventListener('click', async () => {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
      fullscreenText.textContent = 'Modo tela cheia ativado.';
    } else {
      await document.exitFullscreen();
      fullscreenText.textContent = 'Modo tela cheia desativado.';
    }
  } catch {
    fullscreenText.textContent = 'Nao foi possivel alternar a tela cheia.';
  }
});

document.querySelector('#consultarBateria').addEventListener('click', async () => {
  if (!navigator.getBattery) {
    batteryText.textContent = 'Battery API nao esta disponivel neste navegador.';
    return;
  }

  const battery = await navigator.getBattery();
  const level = Math.round(battery.level * 100);
  const charging = battery.charging ? 'carregando' : 'fora do carregador';
  batteryText.textContent = `Nivel da bateria: ${level}% (${charging}).`;
});

const savedName = getSavedName();
if (savedName) {
  nameInput.value = savedName;
  updateGreeting(savedName);
}
