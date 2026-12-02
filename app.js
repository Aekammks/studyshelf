/*
Student Names: Maksatkyzy Ayaulym, Erseit Venera, Berikkyzy Bayan
Student IDs: 240116013, 240116029, 240116011
Course: PED 379 — Web Programming
Section: 03-p
Assignment: Midterm 2 Project
*/
'use strict';

/* ===================== Configuration ===================== */
// API 1: Open Library Search API (free, no key) — finds books on the internet.
const BOOKS_API_URL = 'https://openlibrary.org/search.json';

// API 2: Google Gemini API — AI study assistant in the book chat.
// The key comes from config.js (not committed to GitHub), like an environment variable.
const GEMINI_API_KEY = (window.APP_CONFIG && window.APP_CONFIG.GEMINI_API_KEY) || '';
// Models are tried in order; if one is overloaded or missing, the next one is used.
const GEMINI_MODELS = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-flash-lite-latest'];
const geminiUrlFor = (model) => 'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent';

/* ===================== DOM references ===================== */
const form = document.getElementById('search-form');
const submitBtn = document.getElementById('submit-btn');
const formSuccess = document.getElementById('form-success');
const statusBox = document.getElementById('status');
const bookList = document.getElementById('book-list');
const fields = {
  name: document.getElementById('name'),
  email: document.getElementById('email'),
  topic: document.getElementById('topic'),
  count: document.getElementById('count'),
};

/* ===================== Search form validation ===================== */
// Each validator returns an error message, or '' when the value is valid.
const validators = {
  name: (v) => {
    const value = v.trim();
    if (!value) return 'Name is required.';
    if (value.length < 2) return 'Enter your name (at least 2 characters).';
    if (!/^[\p{L}\s'-]+$/u.test(value)) return 'Name can contain only letters, spaces, hyphens and apostrophes.';
    return '';
  },
  email: (v) => (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? 'Enter a valid email, like id@sdu.edu.kz.' : ''),
  topic: (v) => {
    const value = v.trim();
    if (!value) return 'Topic is required.';
    if (value.length < 3) return 'Enter a topic of at least 3 characters.';
    if (value.length > 80) return 'Topic must be 80 characters or fewer.';
    return '';
  },
  count: (v) => {
    if (v === '') return 'Number of results is required.';
    const n = Number(v);
    return !Number.isInteger(n) || n < 1 || n > 20 ? 'Enter a whole number from 1 to 20.' : '';
  },
};

function showError(field, message) {
  document.getElementById(field + '-error').textContent = message;
  fields[field].classList.toggle('invalid', message !== '');
  fields[field].setAttribute('aria-invalid', message !== '' ? 'true' : 'false');
}

// Validates every field; returns the first invalid field name, or null.
function validateForm() {
  let firstInvalid = null;
  for (const field in validators) {
    const message = validators[field](fields[field].value);
    showError(field, message);
    if (message && !firstInvalid) firstInvalid = field;
  }
  return firstInvalid;
}

/* ===================== Status helper ===================== */
// type: 'loading' | 'success' | 'error' | '' (empty / neutral)
function setStatus(box, type, text) {
  box.hidden = false;
  box.className = 'status ' + type;
  box.textContent = text;
}

/* ===================== Books API (Open Library) ===================== */
async function fetchBooks(topic, limit) {
  const params = new URLSearchParams({
    q: topic,
    limit: limit,
    fields: 'key,title,author_name,first_publish_year,cover_i',
  });
  const response = await fetch(BOOKS_API_URL + '?' + params);
  if (!response.ok) {
    throw new Error('Server responded with status ' + response.status);
  }
  const data = await response.json(); // parse JSON
  return Array.isArray(data.docs) ? data.docs : [];
}

function renderBooks(books) {
  bookList.replaceChildren();
  books.forEach((book) => {
    const li = document.createElement('li');
    li.className = 'book';

    const img = document.createElement('img');
    img.loading = 'lazy';
    img.src = book.cover_i
      ? 'https://covers.openlibrary.org/b/id/' + book.cover_i + '-M.jpg'
      : 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="260"><rect width="100%" height="100%" fill="#d5dbe6"/></svg>');
    img.alt = book.cover_i ? 'Cover of ' + book.title : 'No cover available for ' + book.title;

    const info = document.createElement('div');
    info.className = 'info';

    const title = document.createElement('h3');
    title.textContent = book.title;

    const meta = document.createElement('p');
    const author = book.author_name ? book.author_name[0] : 'Unknown author';
    meta.textContent = author + (book.first_publish_year ? ', ' + book.first_publish_year : '');

    const link = document.createElement('a');
    link.href = 'https://openlibrary.org' + book.key;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'View on Open Library';

    const discussBtn = document.createElement('button');
    discussBtn.type = 'button';
    discussBtn.textContent = 'Discuss this book';
    discussBtn.addEventListener('click', () => openChat(book));

    info.append(title, meta, link, discussBtn);
    li.append(img, info);
    bookList.appendChild(li);
  });
}

/* ===================== Search form submit ===================== */
form.addEventListener('submit', async (event) => {
  event.preventDefault(); // stop the page reload
  formSuccess.textContent = '';
  bookList.replaceChildren();

  const firstInvalid = validateForm();
  if (firstInvalid) { // invalid data is never processed
    setStatus(statusBox, 'error', 'Fix the highlighted fields and try again.');
    fields[firstInvalid].focus();
    return;
  }

  const topic = fields.topic.value.trim();
  formSuccess.textContent = 'Thanks, ' + fields.name.value.trim() + '! Your search was accepted.';
  setStatus(statusBox, 'loading', 'Loading books...');
  submitBtn.disabled = true;

  try {
    const books = await fetchBooks(topic, Number(fields.count.value));
    if (books.length === 0) {
      setStatus(statusBox, '', 'No books found for "' + topic + '". Try a broader topic.');
    } else {
      renderBooks(books);
      setStatus(statusBox, 'success', 'Found ' + books.length + ' books.');
      document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
    }
  } catch (error) {
    console.warn('Book search failed:', error.message);
    setStatus(statusBox, 'error', 'Could not load books. Check your connection and try again.');
  } finally {
    submitBtn.disabled = false;
  }
});

// Live feedback: re-validate a field when the user leaves it.
Object.keys(fields).forEach((field) => {
  fields[field].addEventListener('blur', () => showError(field, validators[field](fields[field].value)));
});

/* ===================== Gemini API (AI study assistant) ===================== */
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function friendlyError(status, apiMessage) {
  if (status === 400 || status === 403) return 'The Gemini API key is invalid or not allowed (' + status + '). Check config.js.';
  if (status === 404) return 'Model not found (404). Update GEMINI_MODELS in app.js.';
  if (status === 429) return 'Too many requests (429). The free quota is used up: wait a minute and try again.';
  if (status >= 500) return 'Gemini is very busy right now (' + status + '). Please try again in a minute.';
  return 'Request failed (' + status + '): ' + apiMessage;
}

// One request to one model. Returns the text of the answer.
async function callGemini(model, body) {
  const response = await fetch(geminiUrlFor(model), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_API_KEY },
    body: JSON.stringify(body),
  });
  const json = await response.json();
  if (!response.ok) {
    const error = new Error(friendlyError(response.status, (json.error && json.error.message) || 'Unknown error'));
    error.status = response.status; // used by the retry logic
    throw error;
  }
  const candidate = json.candidates && json.candidates[0];
  const part = candidate && candidate.content && candidate.content.parts && candidate.content.parts[0];
  return part && part.text ? part.text.trim() : '';
}

// Retries temporary errors (429/500/503) and switches to the next model if needed.
async function askGemini(body, attemptsPerModel = 3) {
  if (!GEMINI_API_KEY) {
    throw new Error('API key is missing. Create config.js from config.example.js and add your Gemini key.');
  }
  let lastError = null;
  for (const model of GEMINI_MODELS) {
    for (let attempt = 1; attempt <= attemptsPerModel; attempt++) {
      try {
        const text = await callGemini(model, body);
        if (text) return text;
        throw Object.assign(new Error('The AI returned an empty answer.'), { status: 503 });
      } catch (error) {
        lastError = error;
        if (error.status === 404) break; // model missing: next model
        const temporary = [429, 500, 502, 503, 504].includes(error.status);
        if (!temporary) throw error; // e.g. wrong key: retrying will not help
        if (attempt < attemptsPerModel) await wait(1500 * attempt);
      }
    }
  }
  throw lastError;
}

/* ===================== Book chat (history in localStorage, per book) ===================== */
const chatSection = document.getElementById('chat');
const chatList = document.getElementById('chat-messages');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-message');
const chatSendBtn = document.getElementById('chat-send');
const summaryBtn = document.getElementById('summary-btn');
const chatStatus = document.getElementById('chat-status');
const chatSuccess = document.getElementById('chat-success');
let currentBook = null;

function bookDescription(book) {
  const author = book.author_name ? book.author_name[0] : 'an unknown author';
  return '"' + book.title + '" by ' + author + (book.first_publish_year ? ' (first published ' + book.first_publish_year + ')' : '');
}

function loadMessages(bookKey) {
  try {
    return JSON.parse(localStorage.getItem('studybuddy-chat:' + bookKey)) || [];
  } catch (error) {
    console.warn('Could not read chat history:', error.message);
    return [];
  }
}

function saveMessages(bookKey, messages) {
  try {
    localStorage.setItem('studybuddy-chat:' + bookKey, JSON.stringify(messages));
  } catch (error) {
    console.warn('Could not save chat history:', error.message);
  }
}

function renderMessages() {
  const messages = loadMessages(currentBook.key);
  chatList.replaceChildren();
  document.getElementById('chat-empty').hidden = messages.length > 0;

  messages.forEach((msg) => {
    const li = document.createElement('li');
    li.className = 'msg ' + (msg.role === 'model' ? 'ai' : 'user');

    const author = document.createElement('strong');
    author.textContent = msg.author;

    const time = document.createElement('time');
    time.textContent = msg.time;

    const text = document.createElement('p');
    text.textContent = msg.text; // textContent keeps all text safe

    li.append(author, time, text);
    chatList.appendChild(li);
  });
  chatList.scrollTop = chatList.scrollHeight;
}

function openChat(book) {
  currentBook = book;
  document.getElementById('chat-title').textContent = 'Chat: ' + book.title;
  chatSuccess.textContent = '';
  chatStatus.hidden = true;
  chatSection.hidden = false;
  renderMessages();
  chatSection.scrollIntoView({ behavior: 'smooth' });
  chatInput.focus({ preventScroll: true });
}

function setChatBusy(isBusy) {
  chatSendBtn.disabled = isBusy;
  summaryBtn.disabled = isBusy;
}

// Adds the user's text to the history, asks Gemini, and adds the AI answer.
async function sendToAssistant(userText) {
  const book = currentBook; // keep a reference in case the user opens another book
  const messages = loadMessages(book.key);
  messages.push({ role: 'user', author: fields.name.value.trim() || 'You', text: userText, time: nowTime() });
  saveMessages(book.key, messages);
  renderMessages();

  // Gemini needs the history to start with a "user" message; send only the last 12 messages.
  const history = messages.slice(-12);
  while (history.length && history[0].role !== 'user') history.shift();

  const body = {
    systemInstruction: {
      parts: [{ text:
        'You are StudyBuddy, a friendly study assistant for university students. ' +
        'The student is discussing the book ' + bookDescription(book) + '. ' +
        'Answer in clear, simple English in at most 150 words. ' +
        'If you are not sure about a detail of the book, say so honestly instead of inventing it.' }],
    },
    contents: history.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
  };

  setChatBusy(true);
  setStatus(chatStatus, 'loading', 'StudyBuddy is thinking...');
  try {
    const answer = await askGemini(body);
    const updated = loadMessages(book.key);
    updated.push({ role: 'model', author: 'StudyBuddy AI', text: answer, time: nowTime() });
    saveMessages(book.key, updated);
    chatStatus.hidden = true;
    if (currentBook === book) renderMessages();
  } catch (error) {
    console.warn('Gemini request failed:', error.message);
    const message = error instanceof TypeError ? 'Network error: check your internet connection and try again.' : error.message;
    setStatus(chatStatus, 'error', message);
  } finally {
    setChatBusy(false);
  }
}

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Chat form validation + submit
chatForm.addEventListener('submit', (event) => {
  event.preventDefault();
  chatSuccess.textContent = '';
  const text = chatInput.value.trim();

  let error = '';
  if (!text) error = 'Please type a question.';
  else if (text.length < 2 || text.length > 300) error = 'Message must be 2–300 characters.';
  document.getElementById('chat-message-error').textContent = error;
  chatInput.classList.toggle('invalid', error !== '');
  if (error) { // invalid: do not send
    chatInput.focus();
    return;
  }

  chatInput.value = '';
  chatSuccess.textContent = 'Message sent!';
  sendToAssistant(text);
});

summaryBtn.addEventListener('click', () => {
  chatSuccess.textContent = '';
  sendToAssistant('Give me a short summary of this book and explain who it is useful for.');
});

document.getElementById('chat-clear').addEventListener('click', () => {
  if (!currentBook) return;
  saveMessages(currentBook.key, []);
  chatStatus.hidden = true;
  chatSuccess.textContent = '';
  renderMessages();
});
