(function () {
  'use strict';

  var STORAGE_KEY = 'financeTrackerTransactions';
  var PAGE_SIZE = 5;

  var state = {
    transactions: [],
    filter: 'all',
    search: '',
    page: 1,
    selectedType: null
  };

  var els = {
    tableBody: document.getElementById('txTableBody'),
    emptyState: document.getElementById('emptyState'),
    totalIncome: document.getElementById('totalIncome'),
    totalExpense: document.getElementById('totalExpense'),
    totalBalance: document.getElementById('totalBalance'),
    balanceCard: document.getElementById('balanceCard'),
    searchInput: document.getElementById('searchInput'),
    filterGroup: document.getElementById('filterGroup'),
    pagination: document.getElementById('pagination'),
    pageInfo: document.getElementById('pageInfo'),
    prevPageBtn: document.getElementById('prevPageBtn'),
    nextPageBtn: document.getElementById('nextPageBtn'),
    modalOverlay: document.getElementById('modalOverlay'),
    openModalBtn: document.getElementById('openModalBtn'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    txForm: document.getElementById('txForm'),
    txTitle: document.getElementById('txTitle'),
    txAmount: document.getElementById('txAmount'),
    txCategory: document.getElementById('txCategory'),
    titleError: document.getElementById('titleError'),
    amountError: document.getElementById('amountError'),
    typeError: document.getElementById('typeError'),
    typeButtons: document.querySelectorAll('.type-btn'),
    donutIncome: document.getElementById('donutIncome'),
    donutExpense: document.getElementById('donutExpense'),
    legendIncomePct: document.getElementById('legendIncomePct'),
    legendExpensePct: document.getElementById('legendExpensePct')
  };

  function loadTransactions() {
    var raw = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      raw = null;
    }

    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (e) {
        /* corrupted data, fall through to seed */
      }
    }

    return [
      { id: 1, title: 'Ish haqi', amount: 4500000, type: 'income', category: 'Ish haqi', date: '2026-09-01' },
      { id: 2, title: 'Oziq-ovqat', amount: 620000, type: 'expense', category: 'Oziq-ovqat', date: '2026-09-03' },
      { id: 3, title: 'Frilanser loyiha', amount: 1200000, type: 'income', category: 'Boshqa', date: '2026-09-05' },
      { id: 4, title: 'Kommunal to\'lovlar', amount: 380000, type: 'expense', category: 'Kommunal', date: '2026-09-07' },
      { id: 5, title: 'Taksi', amount: 45000, type: 'expense', category: 'Transport', date: '2026-09-08' },
      { id: 6, title: 'Kino', amount: 90000, type: 'expense', category: 'O\'yin-kulgi', date: '2026-09-09' }
    ];
  }

  function saveTransactions() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.transactions));
    } catch (e) {
      /* localStorage unavailable — app still works in-memory */
    }
  }

  function formatMoney(n) {
    var sign = n < 0 ? '-' : '';
    var abs = Math.abs(Math.round(n));
    return sign + abs.toLocaleString('en-US') + " so'm";
  }

  function formatDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  function getFilteredTransactions() {
    var list = state.transactions.slice().sort(function (a, b) {
      return new Date(b.date) - new Date(a.date);
    });

    if (state.filter !== 'all') {
      list = list.filter(function (t) { return t.type === state.filter; });
    }

    if (state.search.trim() !== '') {
      var q = state.search.trim().toLowerCase();
      list = list.filter(function (t) {
        return t.title.toLowerCase().indexOf(q) !== -1 ||
               (t.category || '').toLowerCase().indexOf(q) !== -1;
      });
    }

    return list;
  }

  function renderSummary() {
    var income = 0, expense = 0;
    state.transactions.forEach(function (t) {
      if (t.type === 'income') income += t.amount;
      else expense += t.amount;
    });
    var balance = income - expense;

    els.totalIncome.textContent = formatMoney(income);
    els.totalExpense.textContent = formatMoney(expense);
    els.totalBalance.textContent = formatMoney(balance);

    els.balanceCard.classList.toggle('is-negative', balance < 0);

    var total = income + expense;
    var incomePct = total > 0 ? (income / total) * 100 : 0;
    var expensePct = total > 0 ? (expense / total) * 100 : 0;

    var circumference = 2 * Math.PI * 50;
    var incomeLength = (incomePct / 100) * circumference;
    var expenseLength = (expensePct / 100) * circumference;

    els.donutIncome.setAttribute('stroke-dasharray', incomeLength + ' ' + (circumference - incomeLength));
    els.donutExpense.setAttribute('stroke-dasharray', expenseLength + ' ' + (circumference - expenseLength));
    els.donutExpense.setAttribute('transform', 'rotate(' + (-90 + (incomePct / 100) * 360) + ' 60 60)');

    els.legendIncomePct.textContent = Math.round(incomePct) + '%';
    els.legendExpensePct.textContent = Math.round(expensePct) + '%';
  }

  function renderTable() {
    var filtered = getFilteredTransactions();
    var totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (state.page > totalPages) state.page = totalPages;

    var start = (state.page - 1) * PAGE_SIZE;
    var pageItems = filtered.slice(start, start + PAGE_SIZE);

    els.tableBody.innerHTML = '';

    if (pageItems.length === 0) {
      els.emptyState.hidden = false;
    } else {
      els.emptyState.hidden = true;
    }

    pageItems.forEach(function (t) {
      var tr = document.createElement('tr');

      var amountClass = t.type === 'income' ? 'amount-income' : 'amount-expense';
      var sign = t.type === 'income' ? '+ ' : '- ';

      tr.innerHTML =
        '<td>' + escapeHtml(t.title) + '</td>' +
        '<td class="' + amountClass + '">' + sign + formatMoney(t.amount) + '</td>' +
        '<td>' + escapeHtml(t.category || '-') + '</td>' +
        '<td>' + formatDate(t.date) + '</td>' +
        '<td><button class="delete-btn" data-id="' + t.id + '" aria-label="O\'chirish">&times;</button></td>';

      els.tableBody.appendChild(tr);
    });

    els.pageInfo.textContent = state.page + ' / ' + totalPages;
    els.prevPageBtn.disabled = state.page <= 1;
    els.nextPageBtn.disabled = state.page >= totalPages;
  }

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function renderAll() {
    renderSummary();
    renderTable();
  }

  /* ---------- Filter & search ---------- */
  els.filterGroup.addEventListener('click', function (e) {
    var btn = e.target.closest('.filter-btn');
    if (!btn) return;
    els.filterGroup.querySelectorAll('.filter-btn').forEach(function (b) {
      b.classList.remove('active');
    });
    btn.classList.add('active');
    state.filter = btn.getAttribute('data-filter');
    state.page = 1;
    renderTable();
  });

  els.searchInput.addEventListener('input', function () {
    state.search = els.searchInput.value;
    state.page = 1;
    renderTable();
  });

  /* ---------- Pagination ---------- */
  els.prevPageBtn.addEventListener('click', function () {
    if (state.page > 1) {
      state.page -= 1;
      renderTable();
    }
  });

  els.nextPageBtn.addEventListener('click', function () {
    state.page += 1;
    renderTable();
  });

  /* ---------- Delete transaction ---------- */
  els.tableBody.addEventListener('click', function (e) {
    var btn = e.target.closest('.delete-btn');
    if (!btn) return;
    var id = Number(btn.getAttribute('data-id'));
    state.transactions = state.transactions.filter(function (t) { return t.id !== id; });
    saveTransactions();
    renderAll();
  });

  /* ---------- Modal ---------- */
  function openModal() {
    els.modalOverlay.classList.add('open');
    resetForm();
  }

  function closeModal() {
    els.modalOverlay.classList.remove('open');
  }

  els.openModalBtn.addEventListener('click', openModal);
  els.closeModalBtn.addEventListener('click', closeModal);
  els.modalOverlay.addEventListener('click', function (e) {
    if (e.target === els.modalOverlay) closeModal();
  });

  /* ---------- Type toggle ---------- */
  els.typeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      els.typeButtons.forEach(function (b) { b.classList.remove('selected'); });
      btn.classList.add('selected');
      state.selectedType = btn.getAttribute('data-type');
      els.typeError.textContent = '';
    });
  });

  function resetForm() {
    els.txForm.reset();
    state.selectedType = null;
    els.typeButtons.forEach(function (b) { b.classList.remove('selected'); });
    els.titleError.textContent = '';
    els.amountError.textContent = '';
    els.typeError.textContent = '';
    els.txTitle.classList.remove('invalid');
    els.txAmount.classList.remove('invalid');
  }

  /* ---------- Form validation & submit ---------- */
  els.txForm.addEventListener('submit', function (e) {
    e.preventDefault();

    var title = els.txTitle.value.trim();
    var amountRaw = els.txAmount.value.trim();
    var amount = parseFloat(amountRaw);

    var isValid = true;

    els.titleError.textContent = '';
    els.amountError.textContent = '';
    els.typeError.textContent = '';
    els.txTitle.classList.remove('invalid');
    els.txAmount.classList.remove('invalid');

    if (title === '') {
      els.titleError.textContent = "Nomi bo'sh bo'lishi mumkin emas.";
      els.txTitle.classList.add('invalid');
      isValid = false;
    }

    if (amountRaw === '' || isNaN(amount) || amount <= 0) {
      els.amountError.textContent = "To'g'ri summa kiriting (0 dan katta son).";
      els.txAmount.classList.add('invalid');
      isValid = false;
    }

    if (!state.selectedType) {
      els.typeError.textContent = "Tranzaksiya turini tanlang (Kirim yoki Chiqim).";
      isValid = false;
    }

    if (!isValid) return;

    var newTx = {
      id: Date.now(),
      title: title,
      amount: amount,
      type: state.selectedType,
      category: els.txCategory.value,
      date: new Date().toISOString().slice(0, 10)
    };

    state.transactions.push(newTx);
    saveTransactions();
    state.page = 1;
    renderAll();
    closeModal();
  });

  /* ---------- Init ---------- */
  state.transactions = loadTransactions();
  renderAll();
})();
