const BRASIL_API = 'https://brasilapi.com.br/api/cep/v2/';
const STORAGE_KEY = 'ultimoCepConsultado';

const form = document.querySelector('#cepForm');
const cepInput = document.querySelector('#cepBusca');
const cepError = document.querySelector('#cepBuscaErro');
const message = document.querySelector('#mensagemCep');
const resultPanel = document.querySelector('#resultadoCep');
const submitButton = form.querySelector('button[type="submit"]');

const output = {
  cep: document.querySelector('#resCep'),
  logradouro: document.querySelector('#resLogradouro'),
  bairro: document.querySelector('#resBairro'),
  cidade: document.querySelector('#resCidade'),
  uf: document.querySelector('#resUf'),
  servico: document.querySelector('#resServico')
};

const onlyNumbers = (value) => value.replace(/\D/g, '');

function formatCep(value) {
  const numbers = onlyNumbers(value).slice(0, 8);
  if (numbers.length <= 5) return numbers;
  return `${numbers.slice(0, 5)}-${numbers.slice(5)}`;
}

function setMessage(text, type = '') {
  message.className = `message ${type}`.trim();
  message.textContent = text;
}

function validateCep() {
  const cep = onlyNumbers(cepInput.value);
  cepError.textContent = '';

  if (cep.length !== 8) {
    cepError.textContent = 'Informe um CEP com 8 digitos.';
    return null;
  }

  return cep;
}

function renderAddress(address) {
  output.cep.textContent = address.cep || '-';
  output.logradouro.textContent = address.street || '-';
  output.bairro.textContent = address.neighborhood || '-';
  output.cidade.textContent = address.city || '-';
  output.uf.textContent = address.state || '-';
  output.servico.textContent = address.service || '-';
  resultPanel.classList.remove('hidden');
}

async function fetchCep(cep) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(`${BRASIL_API}${cep}`, {
      signal: controller.signal
    });

    if (response.status === 404) {
      throw new Error('CEP nao encontrado.');
    }

    if (!response.ok) {
      throw new Error('A API retornou um erro. Tente novamente mais tarde.');
    }

    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

cepInput.addEventListener('input', () => {
  cepInput.value = formatCep(cepInput.value);
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const cep = validateCep();

  if (!cep) {
    resultPanel.classList.add('hidden');
    setMessage('Corrija o CEP antes de buscar.', 'error-message');
    return;
  }

  submitButton.disabled = true;
  setMessage('Buscando endereco...', 'loading');

  try {
    const address = await fetchCep(cep);
    renderAddress(address);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(address));
    setMessage('Endereco encontrado com sucesso.', 'success');
  } catch (error) {
    resultPanel.classList.add('hidden');
    const text = error.name === 'AbortError'
      ? 'Tempo de busca esgotado. Verifique sua conexao e tente novamente.'
      : error.message;

    setMessage(text, 'error-message');
  } finally {
    submitButton.disabled = false;
  }
});

const cachedAddress = localStorage.getItem(STORAGE_KEY);
if (cachedAddress) {
  try {
    const address = JSON.parse(cachedAddress);
    cepInput.value = formatCep(address.cep || '');
    renderAddress(address);
    setMessage('Ultima consulta restaurada do LocalStorage.', 'success');
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
}
