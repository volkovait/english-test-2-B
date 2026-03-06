(function () {
  'use strict';

  const ANSWERS = {
    grammar1: [
      'Are you from the USA?',
      'Where are my bags?',
      "You aren't an actor.",
      'We are students.',
      "They aren't from Argentina.",
      'Are you Chinese?',
      'We are nurses.'
    ],
    grammar2: ['my', 'Her', 'Their', 'Our', 'His', 'Its', 'your'],
    grammar3: ['Where', 'How old', 'What', 'Who', 'When', 'How'],
    vocab4: ['D', 'F', 'A', 'E', 'B', 'C'],
    vocab5: ['woman', 'girl', 'son', 'child', 'family', 'parents', 'husband'],
    vocab6: ['fourteen', 'seventy-nine', 'twenty', 'eleven', 'ninety', 'forty-three', 'thirty-one'],
    howto7: ['How', "I'm", 'day', 'is', 'your', 'Not', 'your', 'time', 'for', 'See'],
    readingTf: ['F', 'T', 'T', 'T', 'F'],
    readingMatch: ['E', 'A', 'B', 'D', 'C'],
    readingCorrect: ['your', 'How old', 'his', 'and', "Where's"]
  };

  const MAX_SCORE = 65; // Part A 50 + Part B reading 15 (writing 15 not auto-checked)

  const questionNames = [
    'w1-1', 'w1-2', 'w1-3', 'w1-4', 'w1-5', 'w1-6', 'w1-7',
    'g2-1', 'g2-2', 'g2-3', 'g2-4', 'g2-5', 'g2-6', 'g2-7',
    'g3-1', 'g3-2', 'g3-3', 'g3-4', 'g3-5', 'g3-6',
    'match4-1', 'match4-2', 'match4-3', 'match4-4', 'match4-5', 'match4-6',
    'v5-1', 'v5-2', 'v5-3', 'v5-4', 'v5-5', 'v5-6', 'v5-7',
    'v6-1', 'v6-2', 'v6-3', 'v6-4', 'v6-5', 'v6-6', 'v6-7',
    'c7-1', 'c7-2', 'c7-3', 'c7-4', 'c7-5', 'c7-6', 'c7-7', 'c7-8', 'c7-9', 'c7-10',
    'tf-1', 'tf-2', 'tf-3', 'tf-4', 'tf-5',
    'matchR-1', 'matchR-2', 'matchR-3', 'matchR-4', 'matchR-5',
    'rc-1', 'rc-2', 'rc-3', 'rc-4', 'rc-5'
  ];

  const correctAnswersDisplay = [
    'Are you from the USA?',
    'Where are my bags?',
    "You aren't an actor.",
    'We are students.',
    "They aren't from Argentina.",
    'Are you Chinese?',
    'We are nurses.',
    '1 my', '2 Her', '3 Their', '4 Our', '5 His', '6 Its', '7 your',
    'Where', 'How old', 'What', 'Who', 'When', 'How',
    '1 new→D old', '2 big→F small', '3 easy→A difficult', '4 good→E bad', '5 happy→B sad', '6 hot→C cold',
    'woman', 'girl', 'son', 'child', 'family', 'parents', 'husband',
    'fourteen', 'seventy-nine', 'twenty', 'eleven', 'ninety', 'forty-three', 'thirty-one',
    'How', "I'm", 'day', 'is', 'your', 'Not', 'your', 'time', 'for', 'See',
    'Anna is Australian. — False',
    'Jon is a police officer. — True',
    'Anna and Jon are in a city. — True',
    'Adam is a student. — True',
    'Charlotte is Japanese. — False',
    'Anna — E. is from Poland',
    'Jon — A. is from a small town',
    'Adam — B. is not in Australia',
    'Charlotte — D. is 12 years old',
    'Jamie — C. is two years old',
    'you\'re → your',
    'What old → How old',
    'he → his',
    'to → and',
    "Who's → Where's"
  ];

  const toastEl = document.getElementById('result-toast');
  const checkBtn = document.getElementById('check-btn');
  const nameInput = document.getElementById('user-name');
  const confirmModal = document.getElementById('confirm-modal');
  const confirmSubmitBtn = document.getElementById('confirm-submit-btn');
  const confirmCancelBtn = document.getElementById('confirm-cancel-btn');
  const scoreDisplay = document.getElementById('score-display');

  function getFieldValue(name) {
    if (name.indexOf('tf-') === 0) {
      const checked = document.querySelector('input[name="' + name + '"]:checked');
      return checked ? checked.value : '';
    }
    const el = document.querySelector('.test-section [name="' + name + '"]');
    return el ? (el.value || '') : '';
  }

  function isAllFilled() {
    for (let i = 0; i < questionNames.length; i++) {
      const v = getFieldValue(questionNames[i]);
      if (normalizeText(String(v)) === '') return false;
    }
    return true;
  }

  function hasName() {
    return nameInput && normalizeText(nameInput.value) !== '';
  }

  function showModal() {
    if (confirmModal) confirmModal.classList.remove('hidden');
  }

  function hideModal() {
    if (confirmModal) confirmModal.classList.add('hidden');
  }

  function showToast(message, type) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.className = 'toast ' + (type || 'info');
    toastEl.classList.remove('hidden');
    setTimeout(function () {
      toastEl.classList.add('hidden');
    }, 5000);
  }

  function normalizeText(s) {
    return (s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function clearFeedback() {
    document.querySelectorAll('.test-section input, .test-section select').forEach(function (el) {
      el.classList.remove('correct', 'incorrect');
    });
    document.querySelectorAll('.tf-list li').forEach(function (li) {
      li.classList.remove('correct', 'incorrect');
    });
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function sendMessageToTelegram(token, chatId, message, parseMode) {
    const url = 'https://api.telegram.org/bot' + token + '/sendMessage';
    const data = { chat_id: chatId, text: message };
    if (parseMode) data.parse_mode = parseMode;
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
      .then(function (r) { return r.json(); })
      .then(function (result) { console.log('Сообщение отправлено:', result); })
      .catch(function (err) { console.error('Ошибка при отправке:', err); });
  }

  function answersMatch(userVal, correctVal, isTextInput) {
    if (isTextInput) {
      const u = normalizeText(userVal);
      const c = normalizeText(correctVal);
      if (u === c) return true;
      if (c === "where's" && (u === "where's" || u === "where is")) return true;
      return false;
    }
    return (userVal || '') === (correctVal || '');
  }

  function checkGrammar1() {
    let score = 0;
    for (let i = 0; i < 7; i++) {
      const input = document.querySelector('input[name="w1-' + (i + 1) + '"]');
      const value = normalizeText(input ? input.value : '');
      const expected = normalizeText(ANSWERS.grammar1[i]);
      const correct = value === expected;
      if (correct) score++;
      if (input) input.classList.add(correct ? 'correct' : 'incorrect');
    }
    return score;
  }

  function checkGrammar2() {
    let score = 0;
    for (let i = 0; i < 7; i++) {
      const select = document.querySelector('select[name="g2-' + (i + 1) + '"]');
      const value = select ? select.value : '';
      const correct = value === ANSWERS.grammar2[i];
      if (correct) score++;
      if (select) select.classList.add(correct ? 'correct' : 'incorrect');
    }
    return score;
  }

  function checkGrammar3() {
    let score = 0;
    for (let i = 0; i < 6; i++) {
      const select = document.querySelector('select[name="g3-' + (i + 1) + '"]');
      const value = select ? select.value : '';
      const correct = value === ANSWERS.grammar3[i];
      if (correct) score++;
      if (select) select.classList.add(correct ? 'correct' : 'incorrect');
    }
    return score;
  }

  function checkVocab4() {
    let score = 0;
    for (let i = 0; i < 6; i++) {
      const select = document.querySelector('select[name="match4-' + (i + 1) + '"]');
      const value = select ? select.value : '';
      const correct = value === ANSWERS.vocab4[i];
      if (correct) score++;
      if (select) select.classList.add(correct ? 'correct' : 'incorrect');
    }
    return score;
  }

  function checkVocab5() {
    let score = 0;
    for (let i = 0; i < 7; i++) {
      const input = document.querySelector('input[name="v5-' + (i + 1) + '"]');
      const value = normalizeText(input ? input.value : '');
      const expected = normalizeText(ANSWERS.vocab5[i]);
      const correct = value === expected;
      if (correct) score++;
      if (input) input.classList.add(correct ? 'correct' : 'incorrect');
    }
    return score;
  }

  function checkVocab6() {
    const alternatives = [
      ['fourteen', '14'],
      ['seventy-nine', 'seventy nine'],
      ['twenty'],
      ['eleven', '11'],
      ['ninety', '90'],
      ['forty-three', 'forty three'],
      ['thirty-one', 'thirty one']
    ];
    let score = 0;
    for (let i = 0; i < 7; i++) {
      const input = document.querySelector('input[name="v6-' + (i + 1) + '"]');
      const value = normalizeText(input ? input.value : '');
      const opts = alternatives[i];
      const correct = opts.some(function (opt) { return value === normalizeText(opt); });
      if (correct) score++;
      if (input) input.classList.add(correct ? 'correct' : 'incorrect');
    }
    return score;
  }

  function checkHowto7() {
    let score = 0;
    for (let i = 0; i < 10; i++) {
      const select = document.querySelector('select[name="c7-' + (i + 1) + '"]');
      const value = select ? select.value : '';
      const correct = value === ANSWERS.howto7[i];
      if (correct) score++;
      if (select) select.classList.add(correct ? 'correct' : 'incorrect');
    }
    return score;
  }

  function checkReadingTf() {
    let score = 0;
    for (let i = 0; i < 5; i++) {
      const name = 'tf-' + (i + 1);
      const checked = document.querySelector('input[name="' + name + '"]:checked');
      const value = checked ? checked.value : '';
      const correct = value === ANSWERS.readingTf[i];
      if (correct) score++;
      const li = document.querySelector('.tf-list li:nth-child(' + (i + 1) + ')');
      if (li) li.classList.add(correct ? 'correct' : 'incorrect');
    }
    return score;
  }

  function checkReadingMatch() {
    let score = 0;
    for (let i = 0; i < 5; i++) {
      const select = document.querySelector('select[name="matchR-' + (i + 1) + '"]');
      const value = select ? select.value : '';
      const correct = value === ANSWERS.readingMatch[i];
      if (correct) score++;
      if (select) select.classList.add(correct ? 'correct' : 'incorrect');
    }
    return score;
  }

  function checkReadingCorrect() {
    const alternatives = [
      ['your'],
      ['how old'],
      ['his'],
      ['and'],
      ["where's", 'where is']
    ];
    let score = 0;
    for (let i = 0; i < 5; i++) {
      const input = document.querySelector('input[name="rc-' + (i + 1) + '"]');
      const value = normalizeText(input ? input.value : '');
      const opts = alternatives[i];
      const correct = opts.some(function (opt) { return value === opt; });
      if (correct) score++;
      if (input) input.classList.add(correct ? 'correct' : 'incorrect');
    }
    return score;
  }

  function isAnswerCorrect(name, userVal) {
    if (name.indexOf('w1-') === 0) {
      const i = parseInt(name.replace('w1-', ''), 10) - 1;
      return answersMatch(userVal, ANSWERS.grammar1[i], true);
    }
    if (name.indexOf('g2-') === 0) {
      const i = parseInt(name.replace('g2-', ''), 10) - 1;
      return userVal === ANSWERS.grammar2[i];
    }
    if (name.indexOf('g3-') === 0) {
      const i = parseInt(name.replace('g3-', ''), 10) - 1;
      return userVal === ANSWERS.grammar3[i];
    }
    if (name.indexOf('match4-') === 0) {
      const i = parseInt(name.replace('match4-', ''), 10) - 1;
      return userVal === ANSWERS.vocab4[i];
    }
    if (name.indexOf('v5-') === 0) {
      const i = parseInt(name.replace('v5-', ''), 10) - 1;
      return answersMatch(userVal, ANSWERS.vocab5[i], true);
    }
    if (name.indexOf('v6-') === 0) {
      const opts = [['fourteen', '14'], ['seventy-nine', 'seventy nine'], ['twenty'], ['eleven', '11'], ['ninety', '90'], ['forty-three', 'forty three'], ['thirty-one', 'thirty one']];
      const i = parseInt(name.replace('v6-', ''), 10) - 1;
      return opts[i] && opts[i].some(function (opt) { return normalizeText(userVal) === normalizeText(opt); });
    }
    if (name.indexOf('c7-') === 0) {
      const i = parseInt(name.replace('c7-', ''), 10) - 1;
      return userVal === ANSWERS.howto7[i];
    }
    if (name.indexOf('tf-') === 0) {
      const i = parseInt(name.replace('tf-', ''), 10) - 1;
      return userVal === ANSWERS.readingTf[i];
    }
    if (name.indexOf('matchR-') === 0) {
      const i = parseInt(name.replace('matchR-', ''), 10) - 1;
      return userVal === ANSWERS.readingMatch[i];
    }
    if (name.indexOf('rc-') === 0) {
      const opts = [['your'], ['how old'], ['his'], ['and'], ["where's", 'where is']];
      const i = parseInt(name.replace('rc-', ''), 10) - 1;
      return opts[i] && opts[i].some(function (opt) { return normalizeText(userVal) === opt; });
    }
    return false;
  }

  function collectErrors() {
    const errors = [];
    for (let idx = 0; idx < questionNames.length; idx++) {
      const name = questionNames[idx];
      const userVal = getFieldValue(name);
      const correct = isAnswerCorrect(name, userVal);
      if (!correct) {
        errors.push({
          num: idx + 1,
          user: normalizeText(String(userVal)) === '' ? '(пусто)' : userVal,
          correct: correctAnswersDisplay[idx]
        });
      }
    }
    return errors;
  }

  function doCheck() {
    clearFeedback();

    const s1 = checkGrammar1();
    const s2 = checkGrammar2();
    const s3 = checkGrammar3();
    const s4 = checkVocab4();
    const s5 = checkVocab5();
    const s6 = checkVocab6();
    const s7 = checkHowto7();
    const s8 = checkReadingTf();
    const s9 = checkReadingMatch();
    const s10 = checkReadingCorrect();

    const total = s1 + s2 + s3 + s4 + s5 + s6 + s7 + s8 + s9 + s10;
    const pct = MAX_SCORE > 0 ? Math.round((total / MAX_SCORE) * 100) : 0;
    const errors = collectErrors();

    const sectionScores = [
      { section: 'grammar-1', score: s1, max: 7 },
      { section: 'grammar-2', score: s2, max: 7 },
      { section: 'grammar-3', score: s3, max: 6 },
      { section: 'vocab-4', score: s4, max: 6 },
      { section: 'vocab-5', score: s5, max: 7 },
      { section: 'vocab-6', score: s6, max: 7 },
      { section: 'howto-7', score: s7, max: 10 },
      { section: 'reading-tf', score: s8, max: 5 },
      { section: 'reading-match', score: s9, max: 5 },
      { section: 'reading-correct', score: s10, max: 5 }
    ];
    sectionScores.forEach(function (item) {
      const badge = document.querySelector('.test-section[data-section="' + item.section + '"] .score-badge');
      if (badge) badge.textContent = item.score + '/' + item.max;
    });

    if (scoreDisplay) {
      scoreDisplay.textContent = 'Баллы (без письма): ' + total + ' из ' + MAX_SCORE + ' (' + pct + '%). Письмо (задание 6) проверяется отдельно.';
      scoreDisplay.classList.remove('hidden');
    }

    let msg = 'Результат: ' + total + ' из ' + MAX_SCORE + ' баллов (' + pct + '%). ';
    if (total >= MAX_SCORE - 2) {
      msg += 'Отлично!';
      showToast(msg, 'success');
    } else if (pct >= 70) {
      msg += 'Хороший результат.';
      showToast(msg, 'success');
    } else {
      msg += 'Проверьте себя ещё раз.';
      showToast(msg, 'info');
    }

    const userName = nameInput ? nameInput.value.trim() : '';
    const resultLabel = total === MAX_SCORE ? 'Отлично!' : (pct >= 70 ? 'Хороший результат.' : 'Проверьте ошибки.');

    function padRight(str, len) {
      const s = String(str);
      return s.length >= len ? s.slice(0, len) : s + (new Array(len - s.length + 1).join(' '));
    }

    let telegramMsg = '<b>Результат теста Unit 2B</b>\n\n<pre>';
    telegramMsg += '┌────────────┬──────────────────────┐\n';
    telegramMsg += '│ Имя        │ ' + padRight(escapeHtml(userName), 20) + '│\n';
    telegramMsg += '├────────────┼──────────────────────┤\n';
    telegramMsg += '│ Баллы      │ ' + padRight(total + ' / ' + MAX_SCORE + ' (' + pct + '%)', 20) + '│\n';
    telegramMsg += '│ Результат  │ ' + padRight(escapeHtml(resultLabel), 20) + '│\n';
    telegramMsg += '└────────────┴──────────────────────┘</pre>';

    if (errors.length > 0) {
      const numCol = 3;
      const userCol = 14;
      const correctCol = 40;
      const sep = ' │ ';
      const headerNum = padRight('№', numCol);
      const headerUser = padRight('Ваш ответ', userCol);
      const headerCorrect = padRight('Правильно', correctCol);
      telegramMsg += '\n\n<b>Ошибки</b>\n<pre>';
      telegramMsg += '┌─────┬─────────────────┬───────────────────────────────────────────┐\n';
      telegramMsg += '│' + sep + headerNum + sep + headerUser + sep + headerCorrect + ' │\n';
      telegramMsg += '├─────┼─────────────────┼───────────────────────────────────────────┤\n';
      errors.forEach(function (e) {
        const num = padRight(e.num, numCol);
        const user = padRight(escapeHtml(e.user).slice(0, userCol), userCol);
        let correct = escapeHtml(e.correct);
        if (correct.length > correctCol) correct = correct.slice(0, correctCol - 2) + '..';
        correct = padRight(correct, correctCol);
        telegramMsg += '│' + sep + num + sep + user + sep + correct + ' │\n';
      });
      telegramMsg += '└─────┴─────────────────┴───────────────────────────────────────────┘</pre>';
    }

    const botToken = '8543757949:AAHkb7EeGKgHpNsH7DJN0sc3jgoM-3U4Ibg';
    const chatId = '385632170';
    sendMessageToTelegram(botToken, chatId, telegramMsg, 'HTML');

    const writingEl = document.getElementById('writing-6');
    const writingText = writingEl ? (writingEl.value || '').trim() : '';
    if (writingText) {
      const writingMsg = '<b>Письмо (задание 6)</b>\n\n<pre>' + escapeHtml(writingText) + '</pre>';
      sendMessageToTelegram(botToken, chatId, writingMsg, 'HTML');
    }
  }

  if (checkBtn) {
    checkBtn.addEventListener('click', function () {
      if (!hasName()) {
        showToast('Введите имя', 'info');
        if (nameInput) nameInput.focus();
        return;
      }
      if (!isAllFilled()) {
        showModal();
      } else {
        doCheck();
      }
    });
  }

  if (confirmSubmitBtn) {
    confirmSubmitBtn.addEventListener('click', function () {
      hideModal();
      if (!hasName()) {
        showToast('Введите имя', 'info');
        if (nameInput) nameInput.focus();
        return;
      }
      doCheck();
    });
  }
  if (confirmCancelBtn) {
    confirmCancelBtn.addEventListener('click', hideModal);
  }
  if (confirmModal) {
    const backdrop = confirmModal.querySelector('.modal-backdrop');
    if (backdrop) backdrop.addEventListener('click', hideModal);
  }
})();
