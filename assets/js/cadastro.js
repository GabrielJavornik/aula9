const REGISTER_API = 'https://backend-node-nmze.onrender.com/register';

const form = document.querySelector('#cadastroForm');
const resultado = document.querySelector('#resultadoCadastro');
const submitButton = form.querySelector('button[type="submit"]');

const fields = {
  nome: document.querySelector('#nome'),
  telefone: document.querySelector('#telefone'),
  cep: document.querySelector('#cep'),
  email: document.querySelector('#email'),
  senha: document.querySelector('#senha'),
  confirmarSenha: document.querySelector('#confirmarSenha')
};

const onlyNumbers = (value) => value.replace(/\D/g, '');

function setError(fieldName, message) {
  document.querySelector(`#${fieldName}Erro`).textContent = message;
}

function clearErrors() {
  Object.keys(fields).forEach((fieldName) => setError(fieldName, ''));
}

function formatPhone(value) {
  const numbers = onlyNumbers(value).slice(0, 11);

  if (numbers.length <= 2) return numbers;
  if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;

  return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`;
}

function formatCep(value) {
  const numbers = onlyNumbers(value).slice(0, 8);
  if (numbers.length <= 5) return numbers;
  return `${numbers.slice(0, 5)}-${numbers.slice(5)}`;
}

function validateForm() {
  clearErrors();

  const nome = fields.nome.value.trim();
  const telefone = onlyNumbers(fields.telefone.value);
  const cep = onlyNumbers(fields.cep.value);
  const email = fields.email.value.trim();
  const senha = fields.senha.value;
  const confirmarSenha = fields.confirmarSenha.value;
  let valid = true;

  if (nome.split(/\s+/).filter(Boolean).length < 2) {
    setError('nome', 'Informe nome e sobrenome.');
    valid = false;
  }

  if (telefone.length !== 11) {
    setError('telefone', 'Informe um telefone no formato (00) 00000-0000.');
    valid = false;
  }

  if (cep.length !== 8) {
    setError('cep', 'Informe um CEP com 8 digitos.');
    valid = false;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setError('email', 'Informe um e-mail valido.');
    valid = false;
  }

  if (senha.length < 6) {
    setError('senha', 'A senha precisa ter pelo menos 6 caracteres.');
    valid = false;
  }

  if (senha !== confirmarSenha) {
    setError('confirmarSenha', 'As senhas precisam ser iguais.');
    valid = false;
  }

  return valid;
}

function setMessage(text, type = '') {
  resultado.className = `message ${type}`.trim();
  resultado.textContent = text;
}

function buildPayload() {
  const phoneNumbers = onlyNumbers(fields.telefone.value);

  return {
    name: fields.nome.value.trim(),
    phone: `${phoneNumbers.slice(0, 2)} ${phoneNumbers.slice(2, 7)}-${phoneNumbers.slice(7)}`,
    cep: fields.cep.value.trim(),
    email: fields.email.value.trim(),
    password: fields.senha.value,
    confirmPassword: fields.confirmarSenha.value
  };
}

fields.telefone.addEventListener('input', () => {
  fields.telefone.value = formatPhone(fields.telefone.value);
});

fields.cep.addEventListener('input', () => {
  fields.cep.value = formatCep(fields.cep.value);
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!validateForm()) {
    setMessage('Corrija os campos destacados antes de enviar.', 'error-message');
    return;
  }

  const payload = buildPayload();
  submitButton.disabled = true;
  setMessage('Enviando cadastro...', 'loading');

  try {
    const response = await fetch(REGISTER_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json')
      ? await response.json()
      : await response.text();

    if (!response.ok) {
      const errorText = typeof data === 'string'
        ? data
        : data.errors?.join(' ') || data.error || data.message || 'Erro ao enviar cadastro.';

      throw new Error(errorText);
    }

    const text = typeof data === 'string'
      ? data
      : [data.message, data.gift ? `Brinde: ${data.gift}` : '']
        .filter(Boolean)
        .join(' ');

    setMessage(text, 'success');
    form.reset();
  } catch (error) {
    const message = error.message === 'Failed to fetch'
      ? 'A conexao com a API foi bloqueada ou falhou. Tente novamente mais tarde.'
      : `A API respondeu: ${error.message}`;

    setMessage(message, 'error-message');
  } finally {
    submitButton.disabled = false;
  }
});
