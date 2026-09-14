/**
 * DON PEPPERONI - LÓGICA DO PONTO DE VENDA (PDV)
 */

(function () {
  'use strict';

  // --- AUTO-DETECÇÃO DE CONTEXT PATH (SUPORTE TOMCAT: ROOT.war OU donpepperoni.war) ---
  const _rawPath = window.location.pathname;
  const _contextPath = _rawPath.replace(/\/index\.html$/i, '').replace(/\/$/, '');
  if (_contextPath && _contextPath !== '') {
    const _origFetch = window.fetch;
    window.fetch = function (input, init) {
      if (typeof input === 'string' && input.startsWith('/api/')) {
        input = _contextPath + input;
      }
      return _origFetch.call(this, input, init);
    };
  }

  // --- ESTADO DA APLICAÇÃO ---
  const state = {
    products: [],
    categories: [],
    selectedCategoryId: 'all',
    searchQuery: '',
    cart: [], // { product, quantity, unitPrice, obsTexto }
    selectedPaymentMethod: 'PIX',
    cpfCnpj: '',
    orders: [],
    activeTab: 'pdv',
    ordersSearchQuery: '',
    ordersPaymentFilter: 'ALL',
    ordersStatusFilter: 'ALL',
    ordersDatePreset: 'TODAY',
    ordersSortColumn: 'dataHora',
    ordersSortDirection: 'desc',
    pendingOrderToReceive: null,
    receiveSelectedPaymentMethod: 'PIX',
    orderToCancel: null,
    editingCategoryId: null,
    editingOrder: null,
    editingOrderPaymentMethod: 'PIX',
    acompanhamentos: [],
    selectedAcompIdsForCat: new Set(),
    selectedAcompIdsForProd: new Set(),
    editingProductId: null,
    productModalSearchQuery: '',
    productModalSelectedCatId: 'all',
    currentUser: null,
    usersList: [],
    groupsList: [],
    systemMenus: [],
    editingUserId: null,
    editingGroupId: null,
    selectedMenuIdsForGroup: new Set(),
  };

  // --- ELEMENTOS DO DOM ---
  const el = {
    clockDisplay: document.getElementById('clockDisplay'),
    searchInput: document.getElementById('searchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    categoriesBar: document.getElementById('categoriesBar'),
    productsGrid: document.getElementById('productsGrid'),
    emptyCatalog: document.getElementById('emptyCatalog'),
    badgeAll: document.getElementById('badgeAll'),

    // Navegação entre Telas
    tabBtnPdv: document.getElementById('tabBtnPdv'),
    tabBtnOrders: document.getElementById('tabBtnOrders'),
    badgeOrdersCount: document.getElementById('badgeOrdersCount'),
    pdvView: document.getElementById('pdvView'),
    ordersViewSection: document.getElementById('ordersViewSection'),

    // Sidebar Retrátil & Navegação Lateral
    appSidebar: document.getElementById('appSidebar'),
    btnSidebarCollapse: document.getElementById('btnSidebarCollapse'),
    sidebarCollapseIcon: document.getElementById('sidebarCollapseIcon'),
    btnToggleSidebar: document.getElementById('btnToggleSidebar'),
    sidebarBackdrop: document.getElementById('sidebarBackdrop'),
    sideNavPdv: document.getElementById('sideNavPdv'),
    sideNavOrders: document.getElementById('sideNavOrders'),
    sideOrdersBadge: document.getElementById('sideOrdersBadge'),
    sideNavCategories: document.getElementById('sideNavCategories'),
    sideNavProducts: document.getElementById('sideNavProducts'),
    sideNavUsers: document.getElementById('sideNavUsers'),
    sideUserBox: document.getElementById('sideUserBox'),
    sideUserName: document.getElementById('sideUserName'),
    sideUserRole: document.getElementById('sideUserRole'),
    sideBtnLogout: document.getElementById('sideBtnLogout'),
    headerViewIcon: document.getElementById('headerViewIcon'),
    headerViewTitle: document.getElementById('headerViewTitle'),

    // Tela de Pedidos (KPIs e Tabela)
    kpiTotalRevenue: document.getElementById('kpiTotalRevenue'),
    kpiTotalOrders: document.getElementById('kpiTotalOrders'),
    kpiAvgTicket: document.getElementById('kpiAvgTicket'),
    kpiTopPayment: document.getElementById('kpiTopPayment'),
    ordersSearchInput: document.getElementById('ordersSearchInput'),
    ordersDatePreset: document.getElementById('ordersDatePreset'),
    ordersCustomDateWrap: document.getElementById('ordersCustomDateWrap'),
    ordersDateStart: document.getElementById('ordersDateStart'),
    ordersDateEnd: document.getElementById('ordersDateEnd'),
    ordersPaymentFilter: document.getElementById('ordersPaymentFilter'),
    ordersStatusFilter: document.getElementById('ordersStatusFilter'),
    btnRefreshOrders: document.getElementById('btnRefreshOrders'),
    btnGenerateTestData: document.getElementById('btnGenerateTestData'),
    kpiCardRevenue: document.getElementById('kpiCardRevenue'),
    kpiCardOrders: document.getElementById('kpiCardOrders'),
    kpiCardAvgTicket: document.getElementById('kpiCardAvgTicket'),
    kpiCardTopPayment: document.getElementById('kpiCardTopPayment'),
    kpiLabelRevenue: document.querySelector('#kpiCardRevenue .kpi-label'),
    kpiLabelOrders: document.querySelector('#kpiCardOrders .kpi-label'),
    thSortId: document.getElementById('thSortId'),
    sortIconId: document.getElementById('sortIconId'),
    thSortDataHora: document.getElementById('thSortDataHora'),
    thSortTotal: document.getElementById('thSortTotal'),
    sortIconDataHora: document.getElementById('sortIconDataHora'),
    sortIconTotal: document.getElementById('sortIconTotal'),
    thOrderStatus: document.getElementById('thOrderStatus'),
    thOrderPayment: document.getElementById('thOrderPayment'),
    thOrderActions: document.getElementById('thOrderActions'),
    ordersTableBody: document.getElementById('ordersTableBody'),
    emptyOrdersState: document.getElementById('emptyOrdersState'),

    // Carrinho / Checkout
    orderItemsList: document.getElementById('orderItemsList'),
    cartEmptyState: document.getElementById('cartEmptyState'),
    orderItemCount: document.getElementById('orderItemCount'),
    btnClearCart: document.getElementById('btnClearCart'),
    btnToggleExpandCart: document.getElementById('btnToggleExpandCart'),
    expandCartIcon: document.getElementById('expandCartIcon'),
    expandCartText: document.getElementById('expandCartText'),
    inputMesaComanda: document.getElementById('inputMesaComanda'),
    inputClientName: document.getElementById('inputClientName'),
    inputCpfCnpj: document.getElementById('inputCpfCnpj'),
    inputDiscount: document.getElementById('inputDiscount'),
    cartPaymentMethodGroup: document.getElementById('cartPaymentMethodGroup'),
    cartCashCalcWrap: document.getElementById('cartCashCalcWrap'),
    inputCartCashReceived: document.getElementById('inputCartCashReceived'),
    cartCashChange: document.getElementById('cartCashChange'),
    cartCheckoutActions: document.getElementById('cartCheckoutActions'),
    paymentButtons: document.querySelectorAll('.btn-payment'),
    summarySubtotal: document.getElementById('summarySubtotal'),
    rowSummaryDiscount: document.getElementById('rowSummaryDiscount'),
    summaryDiscount: document.getElementById('summaryDiscount'),
    summaryTotal: document.getElementById('summaryTotal'),
    btnSavePendingOrder: document.getElementById('btnSavePendingOrder'),
    btnSavePendingText: document.getElementById('btnSavePendingText'),
    btnSubmitOrder: document.getElementById('btnSubmitOrder'),

    // Modal de Cupom
    receiptModal: document.getElementById('receiptModal'),
    btnCloseReceiptModal: document.getElementById('btnCloseReceiptModal'),
    btnPrintReceipt: document.getElementById('btnPrintReceipt'),
    toggleAutoPrint: document.getElementById('toggleAutoPrint'),
    btnNewSale: document.getElementById('btnNewSale'),
    rcDateTime: document.getElementById('rcDateTime'),
    rcSenha: document.getElementById('rcSenha'),
    rcOrderId: document.getElementById('rcOrderId'),
    rcClientCallTag: document.getElementById('rcClientCallTag'),
    rcClientCallName: document.getElementById('rcClientCallName'),
    rcCustomerRow: document.getElementById('rcCustomerRow'),
    rcCustomerNameWrap: document.getElementById('rcCustomerNameWrap'),
    rcCustomerName: document.getElementById('rcCustomerName'),
    rcCustomerDocWrap: document.getElementById('rcCustomerDocWrap'),
    rcCustomerDoc: document.getElementById('rcCustomerDoc'),
    rcItemsBody: document.getElementById('rcItemsBody'),
    rcTotalItemsRow: document.getElementById('rcTotalItemsRow'),
    rcTotalItemsVal: document.getElementById('rcTotalItemsVal'),
    rcSubtotalRow: document.getElementById('rcSubtotalRow'),
    rcSubtotalVal: document.getElementById('rcSubtotalVal'),
    rcDiscountRow: document.getElementById('rcDiscountRow'),
    rcDiscountVal: document.getElementById('rcDiscountVal'),
    rcTotalVal: document.getElementById('rcTotalVal'),
    rcPaymentMethod: document.getElementById('rcPaymentMethod'),

    // Elementos da 2ª Via (Cozinha / Produção)
    rcKitchenDateTime: document.getElementById('rcKitchenDateTime'),
    rcKitchenSenha: document.getElementById('rcKitchenSenha'),
    rcKitchenOrderId: document.getElementById('rcKitchenOrderId'),
    rcKitchenClientCallTag: document.getElementById('rcKitchenClientCallTag'),
    rcKitchenClientCallName: document.getElementById('rcKitchenClientCallName'),
    rcKitchenDeliveryBadge: document.getElementById('rcKitchenDeliveryBadge'),
    rcKitchenItemsBody: document.getElementById('rcKitchenItemsBody'),
    rcKitchenTotalItemsVal: document.getElementById('rcKitchenTotalItemsVal'),
    btnPrintClientOnly: document.getElementById('btnPrintClientOnly'),
    btnPrintKitchenOnly: document.getElementById('btnPrintKitchenOnly'),

    // Modal de Gestão de Produtos
    btnOpenProductsModal: document.getElementById('btnOpenProductsModal'),
    modalProducts: document.getElementById('modalProducts'),
    btnCloseProductsModal: document.getElementById('btnCloseProductsModal'),
    btnCloseProductsModalFooter: document.getElementById('btnCloseProductsModalFooter'),
    prodModalBadge: document.getElementById('prodModalBadge'),
    prodFormBox: document.getElementById('prodFormBox'),
    prodFormActionTitle: document.getElementById('prodFormActionTitle'),
    btnCancelEditProd: document.getElementById('btnCancelEditProd'),
    formProduct: document.getElementById('formProduct'),
    prodEditId: document.getElementById('prodEditId'),
    prodNome: document.getElementById('prodNome'),
    prodPreco: document.getElementById('prodPreco'),
    prodCategoria: document.getElementById('prodCategoria'),
    prodFuncionario: document.getElementById('prodFuncionario'),
    btnNewProdMode: document.getElementById('btnNewProdMode'),
    btnDeleteProd: document.getElementById('btnDeleteProd'),
    btnSubmitProd: document.getElementById('btnSubmitProd'),
    btnSubmitProdText: document.getElementById('btnSubmitProdText'),
    inputSearchProdModal: document.getElementById('inputSearchProdModal'),
    selectCatFilterProdModal: document.getElementById('selectCatFilterProdModal'),
    prodTableBody: document.getElementById('prodTableBody'),
    prodAcompSelectionSection: document.getElementById('prodAcompSelectionSection'),
    prodAcompSectionTitle: document.getElementById('prodAcompSectionTitle'),
    prodAcompBadge: document.getElementById('prodAcompBadge'),
    btnResetProdAcomp: document.getElementById('btnResetProdAcomp'),
    prodAcompHint: document.getElementById('prodAcompHint'),
    prodAcompChipsContainer: document.getElementById('prodAcompChipsContainer'),
    inputQuickNewAcompProd: document.getElementById('inputQuickNewAcompProd'),
    btnQuickAddAcompProd: document.getElementById('btnQuickAddAcompProd'),

    // Modal de Gestão de Categorias
    btnOpenCategoryModal: document.getElementById('btnOpenCategoryModal'),
    modalCategories: document.getElementById('modalCategories'),
    btnCloseCatModal: document.getElementById('btnCloseCatModal'),
    btnCloseCatModalFooter: document.getElementById('btnCloseCatModalFooter'),
    catModalBadge: document.getElementById('catModalBadge'),
    catFormBox: document.getElementById('catFormBox'),
    catFormActionTitle: document.getElementById('catFormActionTitle'),
    btnCancelEditCat: document.getElementById('btnCancelEditCat'),
    formCategory: document.getElementById('formCategory'),
    catEditId: document.getElementById('catEditId'),
    catNomeInput: document.getElementById('catNomeInput'),
    btnSubmitCat: document.getElementById('btnSubmitCat'),
    btnSubmitCatText: document.getElementById('btnSubmitCatText'),
    catTableBody: document.getElementById('catTableBody'),
    catAcompSelectionSection: document.getElementById('catAcompSelectionSection'),
    catAcompSectionTitle: document.getElementById('catAcompSectionTitle'),
    catAcompSelectedCount: document.getElementById('catAcompSelectedCount'),
    catAcompChipsContainer: document.getElementById('catAcompChipsContainer'),
    inputQuickNewAcomp: document.getElementById('inputQuickNewAcomp'),
    btnQuickAddAcomp: document.getElementById('btnQuickAddAcomp'),

    // Modal de Edição de Venda / Pedido
    modalEditOrder: document.getElementById('modalEditOrder'),
    editOrderModalTitle: document.getElementById('editOrderModalTitle'),
    btnCloseEditOrderModal: document.getElementById('btnCloseEditOrderModal'),
    btnCancelEditOrder: document.getElementById('btnCancelEditOrder'),
    btnSaveEditOrder: document.getElementById('btnSaveEditOrder'),
    editOrderMesaComanda: document.getElementById('editOrderMesaComanda'),
    editOrderClientName: document.getElementById('editOrderClientName'),
    editOrderCpfCnpj: document.getElementById('editOrderCpfCnpj'),
    editOrderStatus: document.getElementById('editOrderStatus'),
    editPaymentOptions: document.getElementById('editPaymentOptions'),
    editOrderDiscount: document.getElementById('editOrderDiscount'),
    editOrderItemsCount: document.getElementById('editOrderItemsCount'),
    editOrderItemsList: document.getElementById('editOrderItemsList'),
    editAddProductSelect: document.getElementById('editAddProductSelect'),
    btnAddItemToEditOrder: document.getElementById('btnAddItemToEditOrder'),
    editSummarySubtotal: document.getElementById('editSummarySubtotal'),
    editRowDiscount: document.getElementById('editRowDiscount'),
    editSummaryDiscount: document.getElementById('editSummaryDiscount'),
    editSummaryTotal: document.getElementById('editSummaryTotal'),

    // Toast
    toastContainer: document.getElementById('toastContainer'),

    // Modal de Confirmação de Remoção
    modalConfirmRemove: document.getElementById('modalConfirmRemove'),
    confirmRemoveMessage: document.getElementById('confirmRemoveMessage'),
    btnCancelRemoveItem: document.getElementById('btnCancelRemoveItem'),
    btnConfirmRemoveItem: document.getElementById('btnConfirmRemoveItem'),

    // Modal de Confirmação de Logout
    modalConfirmLogout: document.getElementById('modalConfirmLogout'),
    btnCancelLogout: document.getElementById('btnCancelLogout'),
    btnConfirmLogout: document.getElementById('btnConfirmLogout'),

    // Modal de Recebimento pelo Caixa
    modalReceivePayment: document.getElementById('modalReceivePayment'),
    receiveModalTitle: document.getElementById('receiveModalTitle'),
    btnCloseReceiveModal: document.getElementById('btnCloseReceiveModal'),
    btnCancelReceiveModal: document.getElementById('btnCancelReceiveModal'),
    btnConfirmPaymentSubmit: document.getElementById('btnConfirmPaymentSubmit'),
    receiveOrderTicket: document.getElementById('receiveOrderTicket'),
    receiveOrderId: document.getElementById('receiveOrderId'),
    receiveOrderMesa: document.getElementById('receiveOrderMesa'),
    receiveOrderClient: document.getElementById('receiveOrderClient'),
    receiveOrderDocLine: document.getElementById('receiveOrderDocLine'),
    receiveOrderDoc: document.getElementById('receiveOrderDoc'),
    receiveItemsList: document.getElementById('receiveItemsList'),
    receivePaymentButtons: document.querySelectorAll('#receivePaymentOptions .btn-payment'),
    receiveCashWrap: document.getElementById('receiveCashWrap'),
    inputCashReceived: document.getElementById('inputCashReceived'),
    receiveCashChange: document.getElementById('receiveCashChange'),
    receiveInputDiscount: document.getElementById('receiveInputDiscount'),
    receiveSubtotalVal: document.getElementById('receiveSubtotalVal'),
    receiveDiscountLine: document.getElementById('receiveDiscountLine'),
    receiveDiscountVal: document.getElementById('receiveDiscountVal'),
    receiveTotalVal: document.getElementById('receiveTotalVal'),

    // Modal de Confirmação de Cancelamento de Pedido
    modalConfirmCancelOrder: document.getElementById('modalConfirmCancelOrder'),
    cancelOrderModalTitle: document.getElementById('cancelOrderModalTitle'),
    cancelOrderModalMessage: document.getElementById('cancelOrderModalMessage'),
    btnDismissCancelOrder: document.getElementById('btnDismissCancelOrder'),
    btnExecuteCancelOrder: document.getElementById('btnExecuteCancelOrder'),

    // Barra Móvel Flutuante
    mobileCartBar: document.getElementById('mobileCartBar'),
    mcbCount: document.getElementById('mcbCount'),
    mcbTotal: document.getElementById('mcbTotal'),
    btnMcbOpen: document.getElementById('btnMcbOpen'),
    orderSidebar: document.getElementById('orderSidebar'),

    // Menu Suspenso de Categorias no Celular
    btnQuickCatMenu: document.getElementById('btnQuickCatMenu'),
    mobileTopStickyBar: document.getElementById('mobileTopStickyBar'),
    btnMobileCatDropdown: document.getElementById('btnMobileCatDropdown'),
    mobileTopPills: document.getElementById('mobileTopPills'),
    mobileCategorySheetBackdrop: document.getElementById('mobileCategorySheetBackdrop'),
    sheetCategoriesGrid: document.getElementById('sheetCategoriesGrid'),
    btnCloseCategorySheet: document.getElementById('btnCloseCategorySheet'),

    // Autenticação & Perfil
    loginScreen: document.getElementById('loginScreen'),
    loginForm: document.getElementById('loginForm'),
    loginUsername: document.getElementById('loginUsername'),
    loginPassword: document.getElementById('loginPassword'),
    btnTogglePwd: document.getElementById('btnTogglePwd'),
    loginErrorBox: document.getElementById('loginErrorBox'),
    loginErrorText: document.getElementById('loginErrorText'),
    btnLoginSubmit: document.getElementById('btnLoginSubmit'),
    userProfileBadge: document.getElementById('userProfileBadge'),
    userBadgeName: document.getElementById('userBadgeName'),
    userBadgeRole: document.getElementById('userBadgeRole'),
    btnLogout: document.getElementById('btnLogout'),

    // Gestão de Usuários e Permissões
    btnOpenUsersModal: document.getElementById('btnOpenUsersModal'),
    modalUsers: document.getElementById('modalUsers'),
    btnCloseUsersModal: document.getElementById('btnCloseUsersModal'),
    tabUsersAccounts: document.getElementById('tabUsersAccounts'),
    tabUsersGroups: document.getElementById('tabUsersGroups'),
    panelUsersAccounts: document.getElementById('panelUsersAccounts'),
    panelUsersGroups: document.getElementById('panelUsersGroups'),
    userForm: document.getElementById('userForm'),
    userFormId: document.getElementById('userFormId'),
    userNameInput: document.getElementById('userNameInput'),
    userLoginInput: document.getElementById('userLoginInput'),
    userPasswordInput: document.getElementById('userPasswordInput'),
    userPasswordLabel: document.getElementById('userPasswordLabel'),
    userGroupSelect: document.getElementById('userGroupSelect'),
    userActiveCheck: document.getElementById('userActiveCheck'),
    btnSaveUser: document.getElementById('btnSaveUser'),
    btnCancelUserEdit: document.getElementById('btnCancelUserEdit'),
    userFormTitle: document.getElementById('userFormTitle'),
    usersTableBody: document.getElementById('usersTableBody'),
    usersCountBadge: document.getElementById('usersCountBadge'),
    filterUsersInput: document.getElementById('filterUsersInput'),
    groupForm: document.getElementById('groupForm'),
    groupFormId: document.getElementById('groupFormId'),
    groupNameInput: document.getElementById('groupNameInput'),
    groupDescInput: document.getElementById('groupDescInput'),
    groupActiveCheck: document.getElementById('groupActiveCheck'),
    groupMenuCheckboxes: document.getElementById('groupMenuCheckboxes'),
    btnSaveGroup: document.getElementById('btnSaveGroup'),
    btnCancelGroupEdit: document.getElementById('btnCancelGroupEdit'),
    groupFormTitle: document.getElementById('groupFormTitle'),
    groupsCardsContainer: document.getElementById('groupsCardsContainer'),
    groupsCountBadge: document.getElementById('groupsCountBadge'),
  };

  // --- FORMATAÇÃO MONETÁRIA ---
  function formatMoney(value) {
    return Number(value || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // --- RELÓGIO EM TEMPO REAL ---
  function initClock() {
    function update() {
      const now = new Date();
      el.clockDisplay.textContent = now.toLocaleTimeString('pt-BR');
    }
    update();
    setInterval(update, 1000);
  }

  // --- NOTIFICAÇÕES (TOAST) ---
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icon = type === 'success' ? '✅' : type === 'error' ? '⚠️' : 'ℹ️';
    toast.innerHTML = `<span>${icon}</span><span class="toast-text">${message}</span><span class="toast-close-hint" title="Dispensar">✕</span>`;
    
    let isDismissed = false;
    const dismissToast = () => {
      if (isDismissed) return;
      isDismissed = true;
      toast.style.opacity = '0';
      toast.style.transform = window.innerWidth <= 860 ? 'translateY(-14px)' : 'translateY(12px)';
      toast.style.transition = 'all 0.22s cubic-bezier(0.4, 0, 0.2, 1)';
      setTimeout(() => toast.remove(), 220);
    };

    // Dispensa instantaneamente ao tocar ou clicar no toast
    toast.addEventListener('click', dismissToast);

    el.toastContainer.appendChild(toast);

    // Duração ágil e agradável (2200ms) sem travar a interface
    setTimeout(dismissToast, 2200);
  }

  // --- CARREGAMENTO INICIAL DA API ---
  async function loadInitialData() {
    try {
      const [prodRes, catRes, acompRes] = await Promise.all([
        fetch('/api/produtos'),
        fetch('/api/categorias'),
        fetch('/api/acompanhamentos'),
      ]);

      if (prodRes.ok) {
        state.products = await prodRes.json();
      }
      if (catRes.ok) {
        state.categories = await catRes.json();
      }
      if (acompRes.ok) {
        state.acompanhamentos = await acompRes.json();
      }

      renderCategories();
      renderProducts();
      populateProductModalCategories();
    } catch (err) {
      console.error('Erro ao carregar dados:', err);
      showToast('Falha ao conectar com o servidor da API.', 'error');
    }
  }

  // --- ÍCONES INTELIGENTES PARA AS CATEGORIAS ---
  function getCategoryIcon(nome) {
    const n = (nome || '').toLowerCase();
    if (n.includes('bebida') || n.includes('refrig') || n.includes('suco') || n.includes('cerveja') || n.includes('agua') || n.includes('água')) return '🥤';
    if (n.includes('pizza')) return '🍕';
    if (n.includes('massa') || n.includes('macarr') || n.includes('lasan')) return '🍝';
    if (n.includes('carne') || n.includes('bife') || n.includes('frango') || n.includes('peixe') || n.includes('prote')) return '🥩';
    if (n.includes('prato') || n.includes('carte') || n.includes('execut') || n.includes('almoço')) return '🍲';
    if (n.includes('salada')) return '🥗';
    if (n.includes('porç') || n.includes('adicion') || n.includes('petisco') || n.includes('batata')) return '🍟';
    if (n.includes('doce') || n.includes('sobremesa') || n.includes('torta') || n.includes('açúcar')) return '🍰';
    return '🍽️';
  }

  // --- MENU SUSPENSO / BOTTOM-SHEET DE CATEGORIAS NO CELULAR ---
  function openCategorySheet() {
    if (!el.mobileCategorySheetBackdrop) return;
    renderCategorySheet();
    el.mobileCategorySheetBackdrop.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  function closeCategorySheet() {
    if (!el.mobileCategorySheetBackdrop) return;
    el.mobileCategorySheetBackdrop.style.display = 'none';
    document.body.style.overflow = '';
  }

  function renderCategorySheet() {
    if (!el.sheetCategoriesGrid) return;
    el.sheetCategoriesGrid.innerHTML = '';

    // Opção 'Todas as Categorias'
    const totalCount = state.products.length;
    const isAllActive = state.selectedCategoryId === 'all';
    const cardAll = document.createElement('div');
    cardAll.className = `sheet-cat-card ${isAllActive ? 'active' : ''}`;
    cardAll.innerHTML = `
      <div class="sheet-cat-card-left">
        <span class="sheet-cat-card-icon">🍽️</span>
        <span class="sheet-cat-card-name">Todas as Categorias</span>
      </div>
      <div class="sheet-cat-card-right">
        <span class="sheet-cat-badge">${totalCount} itens</span>
        <span class="sheet-cat-arrow">❯</span>
      </div>
    `;
    cardAll.addEventListener('click', () => {
      closeCategorySheet();
      handleCategorySelect('all');
    });
    el.sheetCategoriesGrid.appendChild(cardAll);

    // Demais categorias cadastradas
    state.categories.forEach((cat) => {
      const count = state.products.filter((p) => p.categoria && p.categoria.id === cat.id).length;
      const isActive = state.selectedCategoryId === cat.id;
      const card = document.createElement('div');
      card.className = `sheet-cat-card ${isActive ? 'active' : ''}`;
      card.innerHTML = `
        <div class="sheet-cat-card-left">
          <span class="sheet-cat-card-icon">${getCategoryIcon(cat.nome)}</span>
          <span class="sheet-cat-card-name">${escapeHtml(cat.nome)}</span>
        </div>
        <div class="sheet-cat-card-right">
          <span class="sheet-cat-badge">${count} itens</span>
          <span class="sheet-cat-arrow">❯</span>
        </div>
      `;
      card.addEventListener('click', () => {
        closeCategorySheet();
        handleCategorySelect(cat.id);
      });
      el.sheetCategoriesGrid.appendChild(card);
    });
  }

  // --- BARRA FIXA SUSPENSA NO TOPO DO CELULAR ---
  function renderMobileTopPills() {
    if (!el.mobileTopPills) return;
    el.mobileTopPills.innerHTML = '';

    // Pílula 'Todas'
    const btnAll = document.createElement('button');
    btnAll.type = 'button';
    btnAll.className = `mobile-top-pill ${state.selectedCategoryId === 'all' ? 'active' : ''}`;
    btnAll.innerHTML = `🍽️ Todas (${state.products.length})`;
    btnAll.addEventListener('click', () => {
      handleCategorySelect('all');
    });
    el.mobileTopPills.appendChild(btnAll);

    state.categories.forEach((cat) => {
      const count = state.products.filter((p) => p.categoria && p.categoria.id === cat.id).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `mobile-top-pill ${state.selectedCategoryId === cat.id ? 'active' : ''}`;
      btn.innerHTML = `${getCategoryIcon(cat.nome)} ${cat.nome} (${count})`;
      btn.addEventListener('click', () => {
        handleCategorySelect(cat.id);
      });
      el.mobileTopPills.appendChild(btn);
    });
  }

  // --- AÇÃO AO CLICAR EM UMA CATEGORIA ---
  function handleCategorySelect(catId, btnElement) {
    state.selectedCategoryId = catId;
    updateActiveCategoryPill();
    renderProducts();

    // Centraliza o botão selecionado na barra horizontal
    if (btnElement && btnElement.scrollIntoView) {
      btnElement.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }

    // No celular, rola suavemente direto para a grade de produtos daquela categoria
    if (window.innerWidth <= 860) {
      const target = document.querySelector('.catalog-section') || el.productsGrid;
      if (target) {
        const offset = 60; // compensação do topo fixo
        const targetTop = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({
          top: Math.max(0, targetTop),
          behavior: 'smooth'
        });
      }
    }
  }

  // --- RENDERIZAR CATEGORIAS ---
  function renderCategories() {
    el.badgeAll.textContent = state.products.length;

    // Remove botões dinâmicos anteriores da barra tradicional
    const pills = el.categoriesBar.querySelectorAll('.category-pill:not([data-category-id="all"])');
    pills.forEach((p) => p.remove());

    state.categories.forEach((cat) => {
      const count = state.products.filter((p) => p.categoria && p.categoria.id === cat.id).length;
      const btn = document.createElement('button');
      btn.className = `category-pill ${state.selectedCategoryId === cat.id ? 'active' : ''}`;
      btn.dataset.categoryId = cat.id;
      btn.innerHTML = `${cat.nome} <span class="badge">${count}</span>`;
      btn.addEventListener('click', () => {
        handleCategorySelect(cat.id, btn);
      });
      el.categoriesBar.appendChild(btn);
    });

    // Renderiza também o menu suspenso e as pílulas rápidas do topo no celular
    renderMobileTopPills();
  }

  function updateActiveCategoryPill() {
    const allPills = el.categoriesBar.querySelectorAll('.category-pill');
    allPills.forEach((pill) => {
      const id = pill.dataset.categoryId;
      const isActive = (id === 'all' && state.selectedCategoryId === 'all') || Number(id) === state.selectedCategoryId;
      pill.classList.toggle('active', isActive);
    });

    // Atualiza pílulas do topo fixo no celular
    if (el.mobileTopPills) {
      const topPills = el.mobileTopPills.querySelectorAll('.mobile-top-pill');
      topPills.forEach((pill, idx) => {
        if (idx === 0) {
          pill.classList.toggle('active', state.selectedCategoryId === 'all');
        } else {
          const cat = state.categories[idx - 1];
          pill.classList.toggle('active', cat && cat.id === state.selectedCategoryId);
        }
      });
    }
  }

  // --- RENDERIZAR PRODUTOS ---
  function renderProducts() {
    el.productsGrid.innerHTML = '';

    const query = state.searchQuery.trim().toLowerCase();
    const filtered = state.products.filter((p) => {
      const matchCat =
        state.selectedCategoryId === 'all' ||
        (p.categoria && p.categoria.id === state.selectedCategoryId);
      const matchSearch =
        !query ||
        p.nome.toLowerCase().includes(query) ||
        (p.categoria && p.categoria.nome.toLowerCase().includes(query));
      return matchCat && matchSearch;
    });

    if (filtered.length === 0) {
      el.emptyCatalog.style.display = 'flex';
      return;
    }

    el.emptyCatalog.style.display = 'none';

    filtered.forEach((prod) => {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.innerHTML = `
        <div class="product-card-top">
          <span class="product-category-tag">${prod.categoria ? prod.categoria.nome : 'Geral'}</span>
          <h3 class="product-name">${prod.nome}</h3>
        </div>
        <div class="product-card-bottom">
          <span class="product-price">${formatMoney(prod.precoBase)}</span>
          <button class="btn-add-item" type="button">
            <span>+</span> Adicionar
          </button>
        </div>
      `;

      card.addEventListener('click', () => {
        addToCart(prod);
      });

      el.productsGrid.appendChild(card);
    });
  }

  // --- GERENCIAMENTO DO CARRINHO ---
  function syncEmployeeDiscount() {
    const employeeDiscount = state.cart.reduce((sum, it) => sum + (it.isFuncionario ? (it.quantity * 2.0) : 0), 0);
    if (el.inputDiscount) {
      el.inputDiscount.value = employeeDiscount > 0 ? employeeDiscount.toFixed(2) : '';
    }
  }

  function toggleEmployeeDiscount(productId) {
    const item = state.cart.find((it) => it.product.id === productId);
    if (!item) return;
    item.isFuncionario = !item.isFuncionario;
    syncEmployeeDiscount();
    renderCart();
    if (item.isFuncionario) {
      showToast(`👤 Desconto de funcionário (-R$ 2,00) aplicado em ${item.product.nome}!`, 'success');
    } else {
      showToast(`Desconto de funcionário removido de ${item.product.nome}.`, 'info');
    }
  }

  function addToCart(product) {
    const existing = state.cart.find((item) => item.product.id === product.id);
    let isNew = false;
    if (existing) {
      existing.quantity += 1;
      if (existing.isFuncionario) {
        syncEmployeeDiscount();
      }
    } else {
      isNew = true;
      state.cart.push({
        product: product,
        quantity: 1,
        unitPrice: product.precoBase,
        obsTexto: '',
        showObsInput: false,
        isFuncionario: false,
      });
    }

    renderCart();
    if (isNew && el.orderItemsList) {
      el.orderItemsList.scrollTo({ top: el.orderItemsList.scrollHeight, behavior: 'smooth' });
    }
    showToast(`${product.nome} adicionado à comanda!`, 'success');
  }

  let pendingItemRemoval = null;

  function askRemoveFromCart(productId) {
    const item = state.cart.find((it) => it.product.id === productId);
    if (!item) return;

    pendingItemRemoval = {
      type: 'cart',
      id: productId,
      name: item.product.nome,
    };

    if (el.confirmRemoveMessage) {
      el.confirmRemoveMessage.innerHTML = `Deseja realmente remover <strong>${escapeHtml(item.product.nome)}</strong> da comanda atual?`;
    }
    if (el.modalConfirmRemove) {
      el.modalConfirmRemove.style.display = 'flex';
      if (el.btnConfirmRemoveItem) el.btnConfirmRemoveItem.focus();
    }
  }

  function askClearCart() {
    if (state.cart.length === 0) return;

    pendingItemRemoval = {
      type: 'clearCart',
      name: 'todos os itens',
    };

    if (el.confirmRemoveMessage) {
      el.confirmRemoveMessage.innerHTML = 'Deseja realmente remover <strong>todos os itens</strong> e limpar a comanda atual?';
    }
    if (el.modalConfirmRemove) {
      el.modalConfirmRemove.style.display = 'flex';
      if (el.btnConfirmRemoveItem) el.btnConfirmRemoveItem.focus();
    }
  }

  function askRemoveEditItem(index) {
    if (!state.editingOrder || !state.editingOrder.itens[index]) return;
    const item = state.editingOrder.itens[index];
    const prodName = item.product ? item.product.nome : 'Item';

    pendingItemRemoval = {
      type: 'edit',
      index: index,
      name: prodName,
    };

    if (el.confirmRemoveMessage) {
      el.confirmRemoveMessage.innerHTML = `Deseja realmente remover <strong>${escapeHtml(prodName)}</strong> do pedido em edição?`;
    }
    if (el.modalConfirmRemove) {
      el.modalConfirmRemove.style.display = 'flex';
      if (el.btnConfirmRemoveItem) el.btnConfirmRemoveItem.focus();
    }
  }

  function closeConfirmRemoveModal() {
    pendingItemRemoval = null;
    if (el.modalConfirmRemove) {
      el.modalConfirmRemove.style.display = 'none';
    }
  }

  function executePendingRemoval() {
    if (!pendingItemRemoval) return;

    const action = pendingItemRemoval;
    closeConfirmRemoveModal();

    if (action.type === 'cart') {
      removeFromCart(action.id);
      showToast(`"${action.name}" removido da comanda.`, 'info');
    } else if (action.type === 'clearCart') {
      clearCart();
      showToast('Comanda limpa com sucesso.', 'info');
    } else if (action.type === 'edit') {
      removeEditItem(action.index);
      showToast(`"${action.name}" removido do pedido.`, 'info');
    }
  }

  function changeQuantity(productId, delta) {
    const item = state.cart.find((it) => it.product.id === productId);
    if (!item) return;

    if (item.quantity + delta <= 0) {
      askRemoveFromCart(productId);
    } else {
      item.quantity += delta;
      if (item.isFuncionario) {
        syncEmployeeDiscount();
      }
      renderCart();
    }
  }

  function removeFromCart(productId) {
    state.cart = state.cart.filter((it) => it.product.id !== productId);
    syncEmployeeDiscount();
    renderCart();
  }

  function toggleObsInput(productId) {
    const item = state.cart.find((it) => it.product.id === productId);
    if (item) {
      item.showObsInput = !item.showObsInput;
      renderCart();
    }
  }

  function updateObsText(productId, text) {
    const item = state.cart.find((it) => it.product.id === productId);
    if (item) {
      item.obsTexto = text;
    }
  }

  function clearCart() {
    state.cart = [];
    if (el.inputClientName) el.inputClientName.value = '';
    if (el.inputMesaComanda) el.inputMesaComanda.value = '';
    if (el.inputDiscount) el.inputDiscount.value = '';
    if (el.inputCartCashReceived) el.inputCartCashReceived.value = '';
    if (el.cartCashChange) el.cartCashChange.textContent = formatMoney(0);
    renderCart();
  }

  // --- VERIFICAÇÃO DE ACOMPANHAMENTO / OBSERVAÇÃO PARA ENTREGA ---
  function isDeliveryObs(text) {
    if (!text || typeof text !== 'string') return false;
    const normalized = text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return /\b(entrega|entregar|viagem|embalar|delivery|levar|embalagem)\b/.test(normalized)
      || normalized.includes('p/ viagem')
      || normalized.includes('p/ entrega')
      || normalized.includes('para entrega')
      || normalized.includes('para viagem');
  }

  // --- SUGESTÕES DE ACOMPANHAMENTOS E OBSERVAÇÕES (REGRA DE PRODUTO COM FALLBACK PARA CATEGORIA) ---
  function getAcompanhamentosForProduct(product) {
    if (!product) return [];

    // 1. REGRA PRINCIPAL: Se houver associação direta de acompanhamentos no produto, usa a do produto
    if (product.acompanhamentos && Array.isArray(product.acompanhamentos) && product.acompanhamentos.length > 0) {
      return product.acompanhamentos.map((a) => a.nome);
    }

    // 2. REGRA DE FALLBACK: Se NÃO houver associação no produto, pega a da categoria
    let cat = null;
    if (product.categoria && product.categoria.id) {
      cat = state.categories.find((c) => c.id === product.categoria.id) || product.categoria;
    }
    if (cat && cat.acompanhamentos && Array.isArray(cat.acompanhamentos) && cat.acompanhamentos.length > 0) {
      return cat.acompanhamentos.map((a) => a.nome);
    }

    // 3. Fallback inteligente caso a categoria também não tenha acompanhamentos cadastrados
    const catName = product && product.categoria && product.categoria.nome ? product.categoria.nome.toLowerCase() : '';
    if (catName.includes('massa')) {
      return ['Para Entrega', 'Embalar p/ viagem', 'Espaguete', 'Fettuccine', 'Penne', 'Fusilli', 'Molho Tomate', 'Molho Branco', 'Bacon', 'Calabresa', 'Presunto', 'Frango', 'Queijo', 'Alho'];
    }
    if (catName.includes('suco')) {
      return ['Laranja', 'Limão', 'Cajá', 'Caju', 'Acerola', 'Goiaba', 'Manga', 'Graviola', 'Abacaxi c/ Hortelã', 'Sem Açúcar', 'Com Gelo'];
    }
    if (catName.includes('proteína') || catName.includes('carte') || catName.includes('salada')) {
      return ['Para Entrega', 'Arroz Branco', 'Arroz Refogado', 'Feijão Preto', 'Feijão Mulato', 'Batata Frita', 'Purê', 'Purê Jerimum', 'Farofa', 'Vinagrete', 'Salada', 'Ovo Frito', 'Embalar p/ viagem'];
    }
    return ['Para Entrega', 'Embalar p/ viagem', 'Sem cebola', 'Ao ponto', 'Bem passado'];
  }

  function getQuickChips(product) {
    return getAcompanhamentosForProduct(product);
  }

  // --- CÁLCULO DE TROCO EM DINHEIRO (CARRINHO) ---
  function updateCartCashChange() {
    if (!el.inputCartCashReceived) return;
    const subtotal = state.cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
    const rawDiscount = el.inputDiscount ? parseFloat(el.inputDiscount.value) || 0 : 0;
    const finalDiscount = Math.min(subtotal, Math.max(0, rawDiscount));
    const total = Math.max(0, subtotal - finalDiscount);

    const cashVal = parseFloat(el.inputCartCashReceived.value) || 0;
    const change = Math.max(0, cashVal - total);
    if (el.cartCashChange) {
      el.cartCashChange.textContent = formatMoney(change);
    }
  }

  function renderCart() {
    el.orderItemsList.innerHTML = '';
    const totalCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    el.orderItemCount.textContent = `${totalCount} ${totalCount === 1 ? 'item' : 'itens'}`;

    const isAtendente = isAtendenteUser();

    if (state.cart.length === 0) {
      el.orderItemsList.appendChild(el.cartEmptyState);
      el.summarySubtotal.textContent = formatMoney(0);
      if (el.rowSummaryDiscount) el.rowSummaryDiscount.style.display = 'none';
      el.summaryTotal.textContent = formatMoney(0);
      updateCartCashChange();

      if (el.btnSubmitOrder) {
        el.btnSubmitOrder.disabled = true;
        el.btnSubmitOrder.querySelector('.btn-text').textContent = '⚡ Finalizar Venda • R$ 0,00';
      }
      if (el.btnSavePendingOrder) {
        el.btnSavePendingOrder.disabled = true;
        if (el.btnSavePendingText) {
          el.btnSavePendingText.textContent = isAtendente
            ? '📝 Enviar Pedido (Aguardando Caixa)'
            : '📝 Salvar como Pendente (Pagar Depois)';
        }
      }
      if (el.mobileCartBar) el.mobileCartBar.style.display = 'none';
      return;
    }

    let subtotal = 0;

    state.cart.forEach((item) => {
      const itemSubtotal = item.unitPrice * item.quantity;
      subtotal += itemSubtotal;

      const card = document.createElement('div');
      card.className = `order-item-card ${item.showObsInput ? 'has-expanded-obs' : ''}`;

      const hasObs = item.obsTexto && item.obsTexto.trim().length > 0;
      const isItemDelivery = isDeliveryObs(item.obsTexto);

      card.innerHTML = `
        <div class="order-item-main">
          <div class="order-item-info">
            <div class="order-item-name">
              ${escapeHtml(item.product.nome)}
              ${isItemDelivery ? '<span class="cart-item-delivery-badge">[ENTREGA]</span>' : ''}
            </div>
            <div class="order-item-unit-price">${formatMoney(item.unitPrice)} un.</div>
          </div>
          <div class="order-item-subtotal">${formatMoney(itemSubtotal)}</div>
        </div>

        <div class="order-item-actions">
          <div class="qty-control">
            <button class="qty-btn btn-minus" type="button">-</button>
            <span class="qty-val">${item.quantity}</span>
            <button class="qty-btn btn-plus" type="button">+</button>
          </div>

          <div class="order-item-extra">
            ${
              item.product && item.product.funcionario
                ? `
              <button class="btn-item-func ${item.isFuncionario ? 'active' : ''}" type="button" title="Aplicar desconto de funcionário (-R$ 2,00 por unidade)">
                👤 Funcionário ${item.isFuncionario ? `✓ (-${formatMoney(item.quantity * 2.0)})` : '(-R$ 2)'}
              </button>
            `
                : ''
            }
            <button class="btn-item-obs ${hasObs ? 'has-obs' : ''}" type="button">
              ✏️ Obs ${hasObs ? '(*)' : ''}
            </button>
            <button class="btn-remove-item" type="button" title="Remover item">&times;</button>
          </div>
        </div>

        ${
          item.showObsInput
            ? `
          <div class="order-item-obs-input-wrap">
            <input type="text" class="order-item-obs-input" placeholder="Ex: Arroz branco, feijão preto, purê..." value="${item.obsTexto || ''}">
            <div class="obs-quick-tags">
              ${getQuickChips(item.product).map(tag => `<span class="obs-chip" data-chip="${tag}">+ ${tag}</span>`).join('')}
            </div>
          </div>
        `
            : ''
        }
      `;

      // Eventos dos botões do item
      card.querySelector('.btn-minus').addEventListener('click', () => changeQuantity(item.product.id, -1));
      card.querySelector('.btn-plus').addEventListener('click', () => changeQuantity(item.product.id, 1));
      card.querySelector('.btn-remove-item').addEventListener('click', () => askRemoveFromCart(item.product.id));
      card.querySelector('.btn-item-obs').addEventListener('click', () => toggleObsInput(item.product.id));

      if (item.product && item.product.funcionario) {
        const btnFunc = card.querySelector('.btn-item-func');
        if (btnFunc) {
          btnFunc.addEventListener('click', () => toggleEmployeeDiscount(item.product.id));
        }
      }

      if (item.showObsInput) {
        const obsInput = card.querySelector('.order-item-obs-input');
        obsInput.addEventListener('input', (e) => updateObsText(item.product.id, e.target.value));

        card.querySelectorAll('.obs-chip').forEach(chip => {
          chip.addEventListener('click', () => {
            const val = chip.dataset.chip;
            let current = obsInput.value.trim();
            if (current) {
              current += ', ' + val;
            } else {
              current = val;
            }
            obsInput.value = current;
            updateObsText(item.product.id, current);
          });
        });
      }

      el.orderItemsList.appendChild(card);
    });

    const rawDiscount = el.inputDiscount ? parseFloat(el.inputDiscount.value) || 0 : 0;
    const discount = Math.max(0, rawDiscount);
    const finalDiscount = Math.min(subtotal, discount);
    const total = Math.max(0, subtotal - finalDiscount);

    el.summarySubtotal.textContent = formatMoney(subtotal);

    if (finalDiscount > 0) {
      if (el.rowSummaryDiscount) el.rowSummaryDiscount.style.display = 'flex';
      if (el.summaryDiscount) el.summaryDiscount.textContent = `- ${formatMoney(finalDiscount)}`;
    } else {
      if (el.rowSummaryDiscount) el.rowSummaryDiscount.style.display = 'none';
    }

    el.summaryTotal.textContent = formatMoney(total);
    updateCartCashChange();

    if (el.btnSubmitOrder) {
      el.btnSubmitOrder.disabled = false;
      el.btnSubmitOrder.querySelector('.btn-text').textContent = `⚡ Finalizar e Receber • ${formatMoney(total)}`;
    }
    if (el.btnSavePendingOrder) {
      el.btnSavePendingOrder.disabled = false;
      if (el.btnSavePendingText) {
        el.btnSavePendingText.textContent = isAtendente
          ? `📝 Enviar Pedido • ${formatMoney(total)}`
          : `📝 Salvar como Pendente (Pagar Depois)`;
      }
    }

    // Atualiza barra móvel flutuante
    if (el.mobileCartBar) {
      if (state.activeTab === 'pdv') {
        el.mobileCartBar.style.display = 'flex';
      }
      if (el.mcbCount) el.mcbCount.textContent = `${totalCount} ${totalCount === 1 ? 'item' : 'itens'}`;
      if (el.mcbTotal) el.mcbTotal.textContent = formatMoney(total);
    }
  }

  // --- FORMA DE PAGAMENTO ---
  function initPaymentSelection() {
    el.paymentButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        el.paymentButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.selectedPaymentMethod = btn.dataset.method;

        if (state.selectedPaymentMethod === 'Dinheiro') {
          if (el.cartCashCalcWrap && !isAtendenteUser()) {
            el.cartCashCalcWrap.style.display = 'block';
            if (el.inputCartCashReceived) el.inputCartCashReceived.focus();
          }
          updateCartCashChange();
        } else {
          if (el.cartCashCalcWrap) el.cartCashCalcWrap.style.display = 'none';
        }
      });
    });
  }

  // --- MÁSCARA CPF / CNPJ ---
  function initCpfCnpjMask() {
    el.inputCpfCnpj.addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g, '');
      if (v.length <= 11) {
        // CPF: 000.000.000-00
        v = v.replace(/(\d{3})(\d)/, '$1.$2');
        v = v.replace(/(\d{3})(\d)/, '$1.$2');
        v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
      } else {
        // CNPJ: 00.000.000/0000-00
        v = v.replace(/^(\d{2})(\d)/, '$1.$2');
        v = v.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3');
        v = v.replace(/\.(\d{3})(\d)/, '.$1/$2');
        v = v.replace(/(\d{4})(\d)/, '$1-$2');
      }
      e.target.value = v;
      state.cpfCnpj = v;
    });
  }

  // --- ENVIAR PEDIDO PENDENTE (FLUXO ATENDENTE / COMANDA ABERTA) ---
  async function savePendingOrder() {
    if (state.cart.length === 0) return;

    if (el.btnSavePendingOrder) {
      el.btnSavePendingOrder.disabled = true;
      el.btnSavePendingOrder.querySelector('.btn-text').textContent = 'Enviando pedido...';
    }

    const rawDiscount = el.inputDiscount ? parseFloat(el.inputDiscount.value) || 0 : 0;
    const subtotal = state.cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
    const finalDiscount = Math.min(subtotal, Math.max(0, rawDiscount));
    const nomeCliente = el.inputClientName ? el.inputClientName.value.trim() : '';
    const mesaComanda = el.inputMesaComanda ? el.inputMesaComanda.value.trim() : '';

    const payload = {
      status: 'PENDENTE',
      formaPagamento: null,
      mesaComanda: mesaComanda || null,
      cpfCnpj: state.cpfCnpj.trim() || null,
      nomeCliente: nomeCliente || null,
      desconto: finalDiscount,
      itens: state.cart.map((item) => ({
        produto: { id: item.product.id },
        quantidade: item.quantity,
        precoUnitario: item.unitPrice,
        obsTexto: item.obsTexto.trim() || null,
        funcionario: !!item.isFuncionario,
      })),
    };

    try {
      const response = await fetch('/api/vendas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Erro no servidor: ${response.status}`);
      }

      const pedidoPendente = await response.json();
      const senhaNum = (pedidoPendente.id % 1000).toString().padStart(3, '0');
      showToast(`Pedido #${senhaNum} enviado para a cozinha com sucesso!`, 'success');

      // Abre o comprovante térmico do pedido
      displayReceipt(pedidoPendente);

      // Limpa formulário e carrinho
      clearCart();
      if (el.inputMesaComanda) el.inputMesaComanda.value = '';
      if (el.inputClientName) el.inputClientName.value = '';
      if (el.inputCpfCnpj) el.inputCpfCnpj.value = '';
      if (el.inputDiscount) el.inputDiscount.value = '';
      state.cpfCnpj = '';

      loadOrders();
    } catch (err) {
      console.error('Falha ao registrar pedido pendente:', err);
      showToast('Erro ao enviar pedido. Verifique o servidor.', 'error');
    } finally {
      if (el.btnSavePendingOrder) el.btnSavePendingOrder.disabled = false;
      renderCart();
    }
  }

  // --- FINALIZAR VENDA DIRETA (CHECKOUT NO CAIXA VIA API) ---
  async function submitOrder() {
    if (state.cart.length === 0) return;

    if (el.btnSubmitOrder) {
      el.btnSubmitOrder.disabled = true;
      el.btnSubmitOrder.querySelector('.btn-text').textContent = 'Processando venda...';
    }

    const rawDiscount = el.inputDiscount ? parseFloat(el.inputDiscount.value) || 0 : 0;
    const subtotal = state.cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
    const finalDiscount = Math.min(subtotal, Math.max(0, rawDiscount));
    const nomeCliente = el.inputClientName ? el.inputClientName.value.trim() : '';
    const mesaComanda = el.inputMesaComanda ? el.inputMesaComanda.value.trim() : '';

    const payload = {
      status: 'FINALIZADO',
      formaPagamento: state.selectedPaymentMethod,
      mesaComanda: mesaComanda || null,
      cpfCnpj: state.cpfCnpj.trim() || null,
      nomeCliente: nomeCliente || null,
      desconto: finalDiscount,
      itens: state.cart.map((item) => ({
        produto: { id: item.product.id },
        quantidade: item.quantity,
        precoUnitario: item.unitPrice,
        obsTexto: item.obsTexto.trim() || null,
        funcionario: !!item.isFuncionario,
      })),
    };

    try {
      const response = await fetch('/api/vendas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Erro no servidor: ${response.status}`);
      }

      const vendaRealizada = await response.json();

      let msgSucesso = 'Venda finalizada com sucesso!';
      if (state.selectedPaymentMethod === 'Dinheiro' && el.inputCartCashReceived) {
        const cashVal = parseFloat(el.inputCartCashReceived.value) || 0;
        const trocoVal = Math.max(0, cashVal - (vendaRealizada.valorTotal || 0));
        if (trocoVal > 0) {
          msgSucesso = `Venda finalizada! Troco a devolver: ${formatMoney(trocoVal)}`;
        }
      }
      showToast(msgSucesso, 'success');

      // Abre o comprovante térmico e dispara impressão automática se ativado
      displayReceipt(vendaRealizada, true);

      // Limpa o carrinho e inputs
      clearCart();
      if (el.inputMesaComanda) el.inputMesaComanda.value = '';
      if (el.inputClientName) el.inputClientName.value = '';
      if (el.inputCpfCnpj) el.inputCpfCnpj.value = '';
      if (el.inputDiscount) el.inputDiscount.value = '';
      state.cpfCnpj = '';

      // Atualiza lista de pedidos e contadores
      loadOrders();
    } catch (err) {
      console.error('Falha ao registrar venda:', err);
      showToast('Erro ao processar venda. Verifique o servidor.', 'error');
    } finally {
      if (el.btnSubmitOrder) el.btnSubmitOrder.disabled = false;
      renderCart();
    }
  }

  // --- EXIBIÇÃO DO CUPOM TÉRMICO (2 VIAS: CLIENTE E COZINHA) ---
  function displayReceipt(venda, autoPrint = false) {
    const dt = new Date(venda.dataHora || Date.now());
    const day = String(dt.getDate()).padStart(2, '0');
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const month = months[dt.getMonth()];
    const hours = String(dt.getHours()).padStart(2, '0');
    const mins = String(dt.getMinutes()).padStart(2, '0');
    const formattedDateTime = `${day}/${month} - ${hours}:${mins}`;

    // 1. Data e Hora
    if (el.rcDateTime) el.rcDateTime.textContent = formattedDateTime;
    if (el.rcKitchenDateTime) el.rcKitchenDateTime.textContent = formattedDateTime;

    // 2. Senha formatada e ID do Pedido
    const senhaNum = (venda.id % 1000).toString().padStart(3, '0');
    if (el.rcSenha) el.rcSenha.textContent = `#${senhaNum}`;
    if (el.rcOrderId) el.rcOrderId.textContent = `ID Pedido: ${venda.id}`;
    if (el.rcKitchenSenha) el.rcKitchenSenha.textContent = `#${senhaNum}`;
    if (el.rcKitchenOrderId) el.rcKitchenOrderId.textContent = `ID Pedido: ${venda.id}`;

    // 3. Chamada do Cliente / Mesa no Cupom Térmico (Ex: CHAMAR: [MESA 04] MARCELO)
    const hasMesa = venda.mesaComanda && venda.mesaComanda.trim();
    const hasName = venda.nomeCliente && venda.nomeCliente.trim();
    let callText = '';

    if (hasMesa || hasName) {
      if (hasMesa && hasName) {
        callText = `[${venda.mesaComanda.trim().toUpperCase()}] ${venda.nomeCliente.trim().toUpperCase()}`;
      } else if (hasMesa) {
        callText = venda.mesaComanda.trim().toUpperCase();
      } else {
        callText = venda.nomeCliente.trim().toUpperCase();
      }
      if (el.rcClientCallTag) el.rcClientCallTag.style.display = 'inline-block';
      if (el.rcClientCallName) el.rcClientCallName.textContent = callText;
      if (el.rcKitchenClientCallTag) el.rcKitchenClientCallTag.style.display = 'inline-block';
      if (el.rcKitchenClientCallName) el.rcKitchenClientCallName.textContent = callText;
    } else {
      if (el.rcClientCallTag) el.rcClientCallTag.style.display = 'none';
      if (el.rcKitchenClientCallTag) el.rcKitchenClientCallTag.style.display = 'none';
    }

    // 4. Dados Cadastrais do Cliente (1ª Via)
    const hasCustomerName = venda.nomeCliente && venda.nomeCliente.trim();
    const hasCustomerDoc = venda.cpfCnpj && venda.cpfCnpj.trim();

    if (hasCustomerName || hasCustomerDoc) {
      if (el.rcCustomerRow) el.rcCustomerRow.style.display = 'block';
      if (el.rcCustomerNameWrap) {
        el.rcCustomerNameWrap.style.display = hasCustomerName ? 'block' : 'none';
        if (hasCustomerName && el.rcCustomerName) el.rcCustomerName.textContent = venda.nomeCliente.trim();
      }
      if (el.rcCustomerDocWrap) {
        el.rcCustomerDocWrap.style.display = hasCustomerDoc ? 'block' : 'none';
        if (hasCustomerDoc && el.rcCustomerDoc) el.rcCustomerDoc.textContent = venda.cpfCnpj.trim();
      }
    } else {
      if (el.rcCustomerRow) el.rcCustomerRow.style.display = 'none';
    }

    // 5. Quantidade Total de Itens (Conferência Geral)
    const totalQtdItens = venda.itens
      ? venda.itens.reduce((sum, item) => sum + (Number(item.quantidade) || 0), 0)
      : 0;

    if (el.rcTotalItemsVal) {
      el.rcTotalItemsVal.textContent = totalQtdItens;
    }
    if (el.rcKitchenTotalItemsVal) {
      el.rcKitchenTotalItemsVal.textContent = `${totalQtdItens} item(ns)`;
    }

    // 5.1 Alerta Geral de Pedido para Entrega / Viagem na Cozinha
    const hasOrderDelivery = (venda.itens && venda.itens.some((item) => isDeliveryObs(item.obsTexto)))
      || isDeliveryObs(venda.mesaComanda)
      || isDeliveryObs(venda.nomeCliente);

    if (el.rcKitchenDeliveryBadge) {
      el.rcKitchenDeliveryBadge.style.display = hasOrderDelivery ? 'block' : 'none';
    }

    // 6. Itens da 1ª Via (Cliente - com valores)
    if (el.rcItemsBody) {
      el.rcItemsBody.innerHTML = '';
      if (venda.itens) {
        venda.itens.forEach((item) => {
          const itemRow = document.createElement('div');
          itemRow.className = 'rc-item-row';
          const itemSubtotal = (item.precoUnitario * item.quantidade).toFixed(2);
          itemRow.innerHTML = `
            <span class="rc-item-qt">${item.quantidade}</span>
            <span class="rc-item-desc">${item.produto ? escapeHtml(item.produto.nome) : 'Item'}</span>
            <span class="rc-item-val">${itemSubtotal}</span>
          `;
          el.rcItemsBody.appendChild(itemRow);

          if (item.funcionario) {
            const funcDiv = document.createElement('div');
            funcDiv.className = 'rc-item-obs';
            funcDiv.textContent = '* Desconto Funcionário (-R$ 2,00)';
            el.rcItemsBody.appendChild(funcDiv);
          }

          if (item.obsTexto) {
            const isItemDeliv = isDeliveryObs(item.obsTexto);
            const obsDiv = document.createElement('div');
            obsDiv.className = `rc-item-obs ${isItemDeliv ? 'delivery-client-obs' : ''}`;
            obsDiv.textContent = `* ${isItemDeliv ? '[PARA ENTREGA] ' : ''}${item.obsTexto}`;
            el.rcItemsBody.appendChild(obsDiv);
          }
        });
      }
    }

    // 7. Itens da 2ª Via (Cozinha / Produção - foco operacional sem valores monetários)
    if (el.rcKitchenItemsBody) {
      el.rcKitchenItemsBody.innerHTML = '';
      if (venda.itens) {
        venda.itens.forEach((item) => {
          const isItemDeliv = isDeliveryObs(item.obsTexto);
          const prodNome = item.produto ? escapeHtml(item.produto.nome.toUpperCase()) : 'ITEM';
          const delivPill = isItemDeliv ? '<span class="delivery-item-pill">[ENTREGA]</span>' : '';

          const kRow = document.createElement('div');
          kRow.className = 'rc-item-row kitchen-item-row';
          kRow.innerHTML = `
            <span class="rc-item-qt" style="font-size: 13px; font-weight: 900;">${item.quantidade}x</span>
            <span class="rc-item-desc" style="font-size: 12px; font-weight: 800;">${prodNome}${delivPill}</span>
          `;
          el.rcKitchenItemsBody.appendChild(kRow);

          if (item.funcionario) {
            const kFuncDiv = document.createElement('div');
            kFuncDiv.className = 'rc-item-obs';
            kFuncDiv.textContent = '* Desconto Funcionário';
            el.rcKitchenItemsBody.appendChild(kFuncDiv);
          }

          if (item.obsTexto) {
            if (isItemDeliv) {
              const delivCallout = document.createElement('div');
              delivCallout.className = 'rc-kitchen-delivery-callout';
              delivCallout.innerHTML = `
                <div class="delivery-callout-tag">>>> EMBALAR P/ ENTREGA <<<</div>
                <div class="delivery-callout-detail">ACOMPANHAMENTO: ${escapeHtml(item.obsTexto)}</div>
              `;
              el.rcKitchenItemsBody.appendChild(delivCallout);
            } else {
              const kObsDiv = document.createElement('div');
              kObsDiv.className = 'rc-item-obs kitchen-obs';
              kObsDiv.innerHTML = `<strong>* OBS:</strong> ${escapeHtml(item.obsTexto)}`;
              el.rcKitchenItemsBody.appendChild(kObsDiv);
            }
          }
        });
      }
    }

    // 8. Subtotal e Desconto no Cupom (1ª Via)
    const subtotalItens = venda.itens
      ? venda.itens.reduce((sum, i) => sum + (i.precoUnitario * i.quantidade), 0)
      : venda.valorTotal;

    const descontoVenda = venda.desconto || 0;

    if (descontoVenda > 0) {
      if (el.rcSubtotalRow) {
        el.rcSubtotalRow.style.display = 'flex';
        el.rcSubtotalVal.textContent = formatMoney(subtotalItens);
      }
      if (el.rcDiscountRow) {
        el.rcDiscountRow.style.display = 'flex';
        el.rcDiscountVal.textContent = `- ${formatMoney(descontoVenda)}`;
      }
    } else {
      if (el.rcSubtotalRow) el.rcSubtotalRow.style.display = 'none';
      if (el.rcDiscountRow) el.rcDiscountRow.style.display = 'none';
    }

    // 9. Total e Pagamento (1ª Via)
    if (el.rcTotalVal) el.rcTotalVal.textContent = formatMoney(venda.valorTotal);
    if (el.rcPaymentMethod) {
      if (venda.status === 'PENDENTE' || !venda.formaPagamento) {
        el.rcPaymentMethod.textContent = 'PENDENTE (Aguardando Pagamento)';
      } else {
        el.rcPaymentMethod.textContent = venda.formaPagamento;
      }
    }

    el.receiptModal.style.display = 'flex';

    // 10. Disparo automático de impressão ao finalizar a venda (se autoPrint === true e opção ativada)
    if (autoPrint) {
      const isAutoPrintEnabled = el.toggleAutoPrint ? el.toggleAutoPrint.checked : true;
      if (isAutoPrintEnabled) {
        setTimeout(() => {
          printThermalReceipt('both');
        }, 150);
      }
    }
  }

  // --- IMPRESSÃO DE CUPOM TÉRMICO DEDICADA (EPSON / ESC-POS: OPÇÃO B - 1 PÁGINA POR VIA COM CORTE) ---
  function printSingleVia(targetMode, onComplete) {
    const receiptEl = document.getElementById('thermalReceiptPaper');
    if (!receiptEl) {
      if (onComplete) onComplete();
      return;
    }

    const iframeId = 'receipt-print-frame-' + Date.now();
    const iframe = document.createElement('iframe');
    iframe.id = iframeId;
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = 'none';
    iframe.style.zIndex = '-9999';
    document.body.appendChild(iframe);

    // Clonar o conteúdo
    const clone = receiptEl.cloneNode(true);
    clone.querySelectorAll('img, svg, picture, .receipt-cut-edge, .rc-logo-wrap, .rc-logo-img').forEach(node => node.remove());

    const viaCliente = clone.querySelector('#rcViaCliente');
    const cutSeparator = clone.querySelector('#rcCutSeparator');
    const viaCozinha = clone.querySelector('#rcViaCozinha');

    if (cutSeparator) cutSeparator.remove();

    if (targetMode === 'client') {
      if (viaCozinha) viaCozinha.remove();
    } else if (targetMode === 'kitchen') {
      if (viaCliente) viaCliente.remove();
    }

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Cupom (${targetMode === 'kitchen' ? 'Cozinha' : 'Cliente'}) - Don Pepperoni</title>
  <style>
    @page {
      margin: 0;
      size: auto;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    img, svg, picture, .rc-logo-wrap, .rc-logo-img {
      display: none !important;
    }
    body {
      font-family: 'Courier New', Courier, monospace, monospace;
      font-size: 11px;
      line-height: 1.25;
      color: #000000;
      background: #ffffff;
      width: 72mm;
      max-width: 72mm;
      margin: 0;
      padding: 2mm 1mm 10mm 1mm; /* Espaço para avanço e corte ideal da bobina térmica */
    }
    .thermal-receipt-paper {
      width: 100% !important;
      max-width: 100% !important;
      margin: 0 !important;
      padding: 0 !important;
      background: #ffffff !important;
      box-shadow: none !important;
      border: none !important;
    }
    .receipt-content {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .rc-section {
      display: flex;
      flex-direction: column;
      gap: 2px;
      width: 100%;
    }
    .rc-header, .rc-kitchen-header {
      text-align: center;
    }
    .rc-title {
      font-size: 13px;
      font-weight: 900;
      letter-spacing: 0.5px;
    }
    .rc-cnpj, .rc-address, .rc-city {
      font-size: 9px;
      font-weight: 700;
      line-height: 1.25;
    }
    .rc-divider {
      overflow: hidden;
      white-space: nowrap;
      letter-spacing: -1px;
      font-weight: 700;
      font-size: 9px;
      margin: 2px 0;
    }
    .rc-subtitle {
      font-weight: 900;
      letter-spacing: 1px;
      font-size: 11px;
      text-align: center;
      margin: 2px 0;
    }
    .kitchen-badge {
      font-size: 11px;
      font-weight: 900;
      border-top: 1px solid #000;
      border-bottom: 1px solid #000;
      padding: 2px 0;
    }
    .rc-row {
      display: flex;
      justify-content: space-between;
      font-size: 10px;
      font-weight: 700;
    }
    .rc-ticket-callout {
      border: 2px dashed #000;
      padding: 4px;
      text-align: center;
      margin: 4px 0;
    }
    .kitchen-callout {
      border: 2px solid #000;
      background: #fafafa;
    }
    .ticket-label {
      display: block;
      font-size: 9px;
      font-weight: 700;
    }
    .ticket-number {
      display: block;
      font-size: 26px;
      font-weight: 900;
      line-height: 1.1;
      margin: 2px 0;
    }
    .rc-client-call-tag {
      display: block;
      border: 1.5px solid #000;
      padding: 2px 4px;
      margin: 3px 0;
      font-size: 11px;
      font-weight: 900;
      text-transform: uppercase;
    }
    .ticket-id {
      display: block;
      font-size: 9px;
      font-weight: 700;
    }
    .rc-customer {
      font-size: 10px;
      font-weight: 700;
      margin: 2px 0;
    }
    .rc-table-head {
      display: grid;
      grid-template-columns: 24px 1fr 62px;
      font-weight: 900;
      font-size: 10px;
      border-bottom: 1px dashed #000;
      padding-bottom: 2px;
      margin-top: 2px;
    }
    .rc-table-head.kitchen-head {
      grid-template-columns: 32px 1fr;
    }
    .rc-table-head .col-val {
      text-align: right;
    }
    .rc-items-body {
      margin: 2px 0;
    }
    .rc-item-row {
      display: grid;
      grid-template-columns: 24px 1fr 62px;
      margin-bottom: 2px;
      font-size: 10px;
      font-weight: 700;
    }
    .rc-item-row.kitchen-item-row {
      grid-template-columns: 32px 1fr;
      font-size: 12px;
      font-weight: 900;
      margin-bottom: 3px;
    }
    .rc-item-val {
      text-align: right;
    }
    .rc-item-obs {
      font-style: italic;
      font-size: 9px;
      padding-left: 24px;
      font-weight: 700;
    }
    .rc-item-obs.kitchen-obs {
      font-size: 10px;
      padding-left: 32px;
      font-style: normal;
      margin-bottom: 2px;
    }
    .rc-totals {
      display: flex;
      flex-direction: column;
      gap: 2px;
      margin: 2px 0;
    }
    .rc-totals .total-big {
      font-size: 12px;
      font-weight: 900;
      border-top: 1px dashed #000;
      padding-top: 2px;
    }
    .rc-total-items-row {
      font-weight: 900;
    }
    .rc-kitchen-summary {
      font-size: 11px;
      font-weight: 900;
      margin: 4px 0;
    }
    .rc-footer-message {
      text-align: center;
      font-size: 9px;
      margin-top: 4px;
      font-weight: 700;
    }
    .rc-kitchen-order-delivery-badge {
      background: #000000 !important;
      color: #ffffff !important;
      font-size: 11px !important;
      font-weight: 900 !important;
      letter-spacing: 0.5px;
      text-align: center;
      padding: 4px 2px !important;
      margin: 4px 0 3px 0 !important;
      border: 2px solid #000000 !important;
    }
    .rc-kitchen-delivery-callout {
      background: #000000 !important;
      color: #ffffff !important;
      border: 2px solid #000000 !important;
      padding: 4px 6px !important;
      margin: 4px 0 6px 0 !important;
      text-align: center;
    }
    .rc-kitchen-delivery-callout * {
      color: #ffffff !important;
      background: transparent !important;
    }
    .delivery-callout-tag {
      font-size: 11px !important;
      font-weight: 900 !important;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      margin-bottom: 2px;
      display: block;
    }
    .delivery-callout-detail {
      font-size: 10px !important;
      font-weight: 700 !important;
      display: block;
    }
    .delivery-item-pill {
      display: inline-block;
      background: #000000 !important;
      color: #ffffff !important;
      font-size: 9px !important;
      font-weight: 900 !important;
      padding: 1px 4px !important;
      margin-left: 4px;
      vertical-align: middle;
    }
    .delivery-client-obs {
      font-weight: 900 !important;
      font-size: 10px !important;
    }
    /* Comando Epson FontControl para corte de guilhotina */
    .epson-cut-command {
      font-family: 'FontControl', 'control', monospace !important;
      font-size: 1px !important;
      line-height: 0 !important;
      color: transparent !important;
      height: 0 !important;
      overflow: hidden !important;
    }
  </style>
</head>
<body>
  ${clone.outerHTML}
  <div class="epson-cut-command">P</div>
</body>
</html>`);
    doc.close();

    let finished = false;
    const finishAction = () => {
      if (finished) return;
      finished = true;
      setTimeout(() => {
        if (iframe && iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
        if (onComplete) onComplete();
      }, 600);
    };

    setTimeout(() => {
      try {
        iframe.contentWindow.focus();
        iframe.contentWindow.onafterprint = () => {
          finishAction();
        };
        iframe.contentWindow.print();
        // Fallback caso o navegador não emita onafterprint
        setTimeout(() => {
          finishAction();
        }, 1200);
      } catch (err) {
        console.warn('Falha na impressão da via:', err);
        finishAction();
      }
    }, 250);
  }

  function printThermalReceipt(targetMode = 'both') {
    if (targetMode === 'client') {
      printSingleVia('client');
    } else if (targetMode === 'kitchen') {
      printSingleVia('kitchen');
    } else {
      // OPÇÃO B: Disparar 1ª via (Cliente - 1 pág), cortar com guilhotina, e em seguida disparar 2ª via (Cozinha - 1 pág), cortando com guilhotina!
      printSingleVia('client', () => {
        setTimeout(() => {
          printSingleVia('kitchen');
        }, 400);
      });
    }
  }

  // --- GESTÃO E EDIÇÃO DE PRODUTOS ---
  function populateProductModalCategories() {
    if (!el.prodCategoria) return;
    el.prodCategoria.innerHTML = '<option value="">Selecione a categoria...</option>';
    if (el.selectCatFilterProdModal) {
      el.selectCatFilterProdModal.innerHTML = '<option value="all">Todas as Categorias</option>';
    }

    state.categories.forEach((cat) => {
      // Select do formulário
      const opt = document.createElement('option');
      opt.value = cat.id;
      opt.textContent = cat.nome;
      el.prodCategoria.appendChild(opt);

      // Select de filtro na listagem
      if (el.selectCatFilterProdModal) {
        const optFilter = document.createElement('option');
        optFilter.value = cat.id;
        optFilter.textContent = cat.nome;
        el.selectCatFilterProdModal.appendChild(optFilter);
      }
    });

    if (el.selectCatFilterProdModal) {
      el.selectCatFilterProdModal.value = state.productModalSelectedCatId;
    }
  }

  function openProductsModal() {
    cancelEditProduct();
    populateProductModalCategories();
    renderProdAcompChips();
    renderProductManagementList();
    if (el.modalProducts) {
      el.modalProducts.style.display = 'flex';
      setTimeout(() => {
        if (el.prodNome) el.prodNome.focus();
      }, 100);
    }
  }

  function closeProductsModal() {
    if (el.modalProducts) {
      el.modalProducts.style.display = 'none';
    }
    cancelEditProduct();
  }

  function renderProdAcompChips() {
    if (!el.prodAcompChipsContainer) return;
    el.prodAcompChipsContainer.innerHTML = '';

    const selectedCount = state.selectedAcompIdsForProd.size;
    const selectedCatId = el.prodCategoria ? el.prodCategoria.value : null;
    const cat = selectedCatId ? state.categories.find((c) => String(c.id) === String(selectedCatId)) : null;
    const catAcompCount = cat && cat.acompanhamentos ? cat.acompanhamentos.length : 0;

    if (selectedCount > 0) {
      if (el.prodAcompBadge) {
        el.prodAcompBadge.textContent = `${selectedCount} ${selectedCount === 1 ? 'específico' : 'específicos'}`;
        el.prodAcompBadge.classList.add('is-specific');
      }
      if (el.btnResetProdAcomp) {
        el.btnResetProdAcomp.style.display = 'inline-block';
      }
      if (el.prodAcompHint) {
        el.prodAcompHint.innerHTML = `🥗 <strong>Opções Exclusivas Ativas:</strong> Este produto possui <strong>${selectedCount} acompanhamento(s) específico(s)</strong>. O cliente só verá estas opções. Para voltar a herdar da categoria, clique em <em>"Usar Padrão da Categoria"</em>.`;
      }
    } else {
      if (el.prodAcompBadge) {
        el.prodAcompBadge.textContent = catAcompCount > 0 ? `Herdando da categoria (${catAcompCount} opções)` : 'Herdando da categoria';
        el.prodAcompBadge.classList.remove('is-specific');
      }
      if (el.btnResetProdAcomp) {
        el.btnResetProdAcomp.style.display = 'none';
      }
      if (el.prodAcompHint) {
        const catInfo = cat ? `da categoria <strong>"${escapeHtml(cat.nome)}"</strong> (${catAcompCount} opções)` : 'da categoria selecionada';
        el.prodAcompHint.innerHTML = `💡 <strong>Herança Automática:</strong> Nenhuma opção exclusiva selecionada. Este produto herdará automaticamente os acompanhamentos ${catInfo}. Se desejar personalizar para este prato, marque os itens abaixo.`;
      }
    }

    if (!state.acompanhamentos || state.acompanhamentos.length === 0) {
      el.prodAcompChipsContainer.innerHTML = `
        <span style="font-size: 0.78rem; color: var(--text-muted); padding: 0.3rem 0;">
          Nenhum acompanhamento cadastrado ainda. Use o campo abaixo para criar o primeiro.
        </span>
      `;
      return;
    }

    state.acompanhamentos.forEach((acomp) => {
      const isSelected = state.selectedAcompIdsForProd.has(acomp.id);
      const chip = document.createElement('div');
      chip.className = `acomp-select-chip ${isSelected ? 'is-selected' : ''}`;
      chip.dataset.acompId = acomp.id;
      chip.innerHTML = `
        <span>${escapeHtml(acomp.nome)}</span>
        <span class="chip-symbol">${isSelected ? '✓' : '+'}</span>
      `;

      chip.addEventListener('click', () => {
        if (state.selectedAcompIdsForProd.has(acomp.id)) {
          state.selectedAcompIdsForProd.delete(acomp.id);
        } else {
          state.selectedAcompIdsForProd.add(acomp.id);
        }
        renderProdAcompChips();
      });

      el.prodAcompChipsContainer.appendChild(chip);
    });
  }

  async function handleQuickAddAcompProd() {
    if (!el.inputQuickNewAcompProd) return;
    const nome = el.inputQuickNewAcompProd.value.trim();
    if (!nome) {
      showToast('Digite o nome do novo acompanhamento.', 'info');
      el.inputQuickNewAcompProd.focus();
      return;
    }

    try {
      const response = await fetch('/api/acompanhamentos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: nome }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.erro || 'Falha ao cadastrar acompanhamento.');
      }

      const novoAcomp = await response.json();

      const exists = state.acompanhamentos.some((a) => a.id === novoAcomp.id);
      if (!exists) {
        state.acompanhamentos.push(novoAcomp);
        state.acompanhamentos.sort((a, b) => a.nome.localeCompare(b.nome));
      }

      state.selectedAcompIdsForProd.add(novoAcomp.id);
      el.inputQuickNewAcompProd.value = '';
      renderProdAcompChips();
      showToast(`Acompanhamento "${novoAcomp.nome}" criado e selecionado para o produto!`, 'success');
    } catch (err) {
      console.error('Erro ao cadastrar acompanhamento:', err);
      showToast(err.message || 'Erro ao cadastrar acompanhamento.', 'error');
    }
  }

  function resetAcompToCategory() {
    state.selectedAcompIdsForProd.clear();
    renderProdAcompChips();
    showToast('Acompanhamentos redefinidos para herdar o padrão da categoria.', 'info');
  }

  function renderProductManagementList() {
    if (!el.prodTableBody) return;
    el.prodTableBody.innerHTML = '';

    const count = state.products.length;
    if (el.prodModalBadge) {
      el.prodModalBadge.textContent = `${count} ${count === 1 ? 'produto' : 'produtos'}`;
    }

    const query = (state.productModalSearchQuery || '').trim().toLowerCase();
    const filterCat = state.productModalSelectedCatId;

    const filtered = state.products.filter((p) => {
      const matchCat = filterCat === 'all' || (p.categoria && String(p.categoria.id) === String(filterCat));
      const matchQuery = !query ||
        p.nome.toLowerCase().includes(query) ||
        (p.categoria && p.categoria.nome.toLowerCase().includes(query));
      return matchCat && matchQuery;
    });

    if (filtered.length === 0) {
      el.prodTableBody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">
            Nenhum produto encontrado.
          </td>
        </tr>
      `;
      return;
    }

    filtered.forEach((prod) => {
      const isEditing = state.editingProductId === prod.id;
      const catNome = prod.categoria ? prod.categoria.nome : 'Sem categoria';

      // Acompanhamentos: Específicos vs Herdados da Categoria
      let acompHtml = '';
      const hasSpecific = prod.acompanhamentos && Array.isArray(prod.acompanhamentos) && prod.acompanhamentos.length > 0;
      if (hasSpecific) {
        const acompNames = prod.acompanhamentos.map((a) => a.nome).join(', ');
        acompHtml = `<span class="prod-acomp-pill" title="Específicos do produto: ${escapeHtml(acompNames)}">🥗 ${prod.acompanhamentos.length} ${prod.acompanhamentos.length === 1 ? 'específico' : 'específicos'}</span>`;
      } else {
        const cat = prod.categoria && prod.categoria.id ? state.categories.find((c) => c.id === prod.categoria.id) || prod.categoria : null;
        const catCount = cat && cat.acompanhamentos && Array.isArray(cat.acompanhamentos) ? cat.acompanhamentos.length : 0;
        if (catCount > 0) {
          const catAcompNames = cat.acompanhamentos.map((a) => a.nome).join(', ');
          acompHtml = `<span class="prod-acomp-pill is-inherited" title="Herdando da categoria (${cat.nome}): ${escapeHtml(catAcompNames)}">📁 Herda da cat. (${catCount})</span>`;
        } else {
          acompHtml = `<span class="prod-acomp-pill is-empty" title="Sem acompanhamentos cadastrados">Nenhum</span>`;
        }
      }

      const tr = document.createElement('tr');
      if (isEditing) tr.className = 'is-row-editing';
      tr.title = `Clique para selecionar e editar "${prod.nome}"`;

      tr.innerHTML = `
        <td class="prod-col-name">
          <div class="prod-name-cell">
            <span class="prod-id-tag">#${prod.id}</span>
            <span class="prod-name-text">${escapeHtml(prod.nome)}</span>
          </div>
        </td>
        <td class="prod-col-cat">
          <span class="prod-cat-pill">${escapeHtml(catNome)}</span>
        </td>
        <td class="prod-col-acomps">
          ${acompHtml}
        </td>
        <td class="prod-col-func">
          ${prod.funcionario 
            ? '<span class="badge-prod-func active" title="Habilita abatimento de R$ 2,00 na venda">👤 -R$ 2,00</span>' 
            : '<span class="badge-prod-func inactive">—</span>'}
        </td>
        <td class="prod-col-price">
          <span class="prod-price-cell">${formatMoney(prod.precoBase)}</span>
        </td>
        <td class="prod-col-actions">
          <div class="prod-actions-cell">
            <button type="button" class="btn-prod-action btn-edit" title="Editar produto">
              ✏️ Editar
            </button>
            <button type="button" class="btn-prod-action btn-delete" title="Excluir produto">
              🗑️ Excluir
            </button>
          </div>
        </td>
      `;

      // Clicar na linha seleciona o produto para edição
      tr.addEventListener('click', (e) => {
        if (e.target.closest('.btn-delete')) return;
        startEditProduct(prod);
      });

      // Botão Editar
      tr.querySelector('.btn-edit').addEventListener('click', (e) => {
        e.stopPropagation();
        startEditProduct(prod);
      });

      // Botão Excluir
      tr.querySelector('.btn-delete').addEventListener('click', (e) => {
        e.stopPropagation();
        deleteProduct(prod);
      });

      el.prodTableBody.appendChild(tr);
    });
  }

  function startEditProduct(prod) {
    state.editingProductId = prod.id;
    if (el.prodEditId) el.prodEditId.value = prod.id;
    if (el.prodNome) el.prodNome.value = prod.nome;
    if (el.prodPreco) el.prodPreco.value = parseFloat(prod.precoBase).toFixed(2);
    if (el.prodCategoria) {
      el.prodCategoria.value = prod.categoria ? prod.categoria.id : '';
    }
    if (el.prodFuncionario) {
      el.prodFuncionario.checked = !!prod.funcionario;
    }

    if (el.prodFormActionTitle) {
      el.prodFormActionTitle.textContent = `Editando Produto: ${prod.nome}`;
    }
    if (el.btnSubmitProdText) {
      el.btnSubmitProdText.textContent = '✓ Salvar Alterações';
    }
    if (el.btnCancelEditProd) {
      el.btnCancelEditProd.style.display = 'inline-block';
    }
    if (el.btnDeleteProd) {
      el.btnDeleteProd.style.display = 'inline-flex';
    }
    if (el.prodFormBox) {
      el.prodFormBox.classList.add('is-editing');
      el.prodFormBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // Carrega acompanhamentos específicos deste produto
    state.selectedAcompIdsForProd.clear();
    if (prod.acompanhamentos && Array.isArray(prod.acompanhamentos)) {
      prod.acompanhamentos.forEach((a) => state.selectedAcompIdsForProd.add(a.id));
    }
    renderProdAcompChips();

    renderProductManagementList();
  }

  function cancelEditProduct() {
    state.editingProductId = null;
    if (el.prodEditId) el.prodEditId.value = '';
    if (el.prodNome) el.prodNome.value = '';
    if (el.prodPreco) el.prodPreco.value = '';
    if (el.prodCategoria) el.prodCategoria.value = '';
    if (el.prodFuncionario) el.prodFuncionario.checked = false;

    if (el.prodFormActionTitle) {
      el.prodFormActionTitle.textContent = 'Cadastrar Novo Produto';
    }
    if (el.btnSubmitProdText) {
      el.btnSubmitProdText.textContent = '+ Cadastrar Produto';
    }
    if (el.btnCancelEditProd) {
      el.btnCancelEditProd.style.display = 'none';
    }
    if (el.btnDeleteProd) {
      el.btnDeleteProd.style.display = 'none';
    }
    if (el.prodFormBox) {
      el.prodFormBox.classList.remove('is-editing');
    }

    state.selectedAcompIdsForProd.clear();
    renderProdAcompChips();

    renderProductManagementList();
  }

  async function handleProductFormSubmit(e) {
    e.preventDefault();

    const nome = el.prodNome.value.trim();
    const preco = parseFloat(el.prodPreco.value);
    const catId = el.prodCategoria.value;

    if (!nome || isNaN(preco) || !catId) {
      showToast('Preencha todos os campos obrigatórios.', 'error');
      return;
    }

    const payload = {
      nome: nome,
      precoBase: preco,
      categoria: { id: Number(catId) },
      acompanhamentos: Array.from(state.selectedAcompIdsForProd).map((id) => ({ id })),
      funcionario: el.prodFuncionario ? el.prodFuncionario.checked : false,
    };

    if (state.editingProductId) {
      // Atualizar produto existente (PUT)
      try {
        const response = await fetch(`/api/produtos/${state.editingProductId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.erro || 'Falha ao atualizar produto.');
        }

        const prodAtualizado = await response.json();

        // Atualiza no estado local
        const idx = state.products.findIndex((p) => p.id === prodAtualizado.id);
        if (idx !== -1) {
          state.products[idx] = prodAtualizado;
        }

        // Atualiza itens no carrinho se o preço/nome/acompanhamentos mudaram
        state.cart.forEach((item) => {
          if (item.product.id === prodAtualizado.id) {
            item.product = prodAtualizado;
            item.unitPrice = prodAtualizado.precoBase;
          }
        });
        renderCart();

        showToast(`Produto "${prodAtualizado.nome}" atualizado com sucesso!`, 'success');
        cancelEditProduct();

        // Atualiza telas
        renderProducts();
        renderCategories(); // atualiza contagem de pratos
      } catch (err) {
        console.error('Erro ao atualizar produto:', err);
        showToast(err.message || 'Erro ao atualizar produto.', 'error');
      }
    } else {
      // Criar novo produto (POST)
      try {
        const response = await fetch('/api/produtos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.erro || 'Falha ao cadastrar produto.');
        }

        const novoProduto = await response.json();
        state.products.push(novoProduto);

        showToast(`Produto "${novoProduto.nome}" cadastrado com sucesso!`, 'success');
        cancelEditProduct();

        // Atualiza telas
        renderProducts();
        renderCategories(); // atualiza contagem de pratos
      } catch (err) {
        console.error('Erro ao cadastrar produto:', err);
        showToast(err.message || 'Erro ao cadastrar produto.', 'error');
      }
    }
  }

  async function deleteProduct(prod) {
    if (!confirm(`Deseja realmente excluir o produto "${prod.nome}"?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/produtos/${prod.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.erro || 'Falha ao excluir produto.');
      }

      // Remove do estado local
      state.products = state.products.filter((p) => p.id !== prod.id);

      // Remove do carrinho se estiver presente
      state.cart = state.cart.filter((item) => item.product.id !== prod.id);
      renderCart();

      showToast(`Produto "${prod.nome}" excluído com sucesso!`, 'success');
      if (state.editingProductId === prod.id) {
        cancelEditProduct();
      } else {
        renderProductManagementList();
      }

      // Atualiza telas
      renderProducts();
      renderCategories();
    } catch (err) {
      console.error('Erro ao excluir produto:', err);
      showToast(err.message || 'Erro ao excluir produto.', 'error');
    }
  }

  // --- GESTÃO E EDIÇÃO DE CATEGORIAS E ACOMPANHAMENTOS ---
  function openCategoryModal() {
    cancelEditCategory();
    renderCategoryManagementList();
    renderCatAcompChips();
    el.modalCategories.style.display = 'flex';
    setTimeout(() => {
      el.catNomeInput.focus();
    }, 100);
  }

  function closeCategoryModal() {
    el.modalCategories.style.display = 'none';
    cancelEditCategory();
  }

  function renderCatAcompChips() {
    if (!el.catAcompChipsContainer) return;
    el.catAcompChipsContainer.innerHTML = '';

    const selectedCount = state.selectedAcompIdsForCat.size;
    if (el.catAcompSelectedCount) {
      el.catAcompSelectedCount.textContent = `${selectedCount} ${selectedCount === 1 ? 'selecionado' : 'selecionados'}`;
    }

    if (!state.acompanhamentos || state.acompanhamentos.length === 0) {
      el.catAcompChipsContainer.innerHTML = `
        <span style="font-size: 0.78rem; color: var(--text-muted); padding: 0.3rem 0;">
          Nenhum acompanhamento cadastrado ainda. Use o campo abaixo para criar o primeiro.
        </span>
      `;
      return;
    }

    state.acompanhamentos.forEach((acomp) => {
      const isSelected = state.selectedAcompIdsForCat.has(acomp.id);
      const chip = document.createElement('div');
      chip.className = `acomp-select-chip ${isSelected ? 'is-selected' : ''}`;
      chip.dataset.acompId = acomp.id;
      chip.innerHTML = `
        <span>${escapeHtml(acomp.nome)}</span>
        <span class="chip-symbol">${isSelected ? '✓' : '+'}</span>
      `;

      chip.addEventListener('click', () => {
        if (state.selectedAcompIdsForCat.has(acomp.id)) {
          state.selectedAcompIdsForCat.delete(acomp.id);
        } else {
          state.selectedAcompIdsForCat.add(acomp.id);
        }
        renderCatAcompChips();
      });

      el.catAcompChipsContainer.appendChild(chip);
    });
  }

  async function handleQuickAddAcomp() {
    if (!el.inputQuickNewAcomp) return;
    const nome = el.inputQuickNewAcomp.value.trim();
    if (!nome) {
      showToast('Digite o nome do novo acompanhamento.', 'info');
      el.inputQuickNewAcomp.focus();
      return;
    }

    try {
      const response = await fetch('/api/acompanhamentos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: nome }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.erro || 'Falha ao cadastrar acompanhamento.');
      }

      const novoAcomp = await response.json();

      const exists = state.acompanhamentos.some((a) => a.id === novoAcomp.id);
      if (!exists) {
        state.acompanhamentos.push(novoAcomp);
        state.acompanhamentos.sort((a, b) => a.nome.localeCompare(b.nome));
      }

      state.selectedAcompIdsForCat.add(novoAcomp.id);
      el.inputQuickNewAcomp.value = '';
      renderCatAcompChips();
      showToast(`Acompanhamento "${novoAcomp.nome}" criado e selecionado!`, 'success');
    } catch (err) {
      console.error('Erro ao cadastrar acompanhamento:', err);
      showToast(err.message || 'Erro ao cadastrar acompanhamento.', 'error');
    }
  }

  function renderCategoryManagementList() {
    if (!el.catTableBody) return;
    el.catTableBody.innerHTML = '';

    const count = state.categories.length;
    el.catModalBadge.textContent = `${count} ${count === 1 ? 'categoria' : 'categorias'}`;

    if (count === 0) {
      el.catTableBody.innerHTML = `
        <tr>
          <td colspan="4" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">
            Nenhuma categoria cadastrada.
          </td>
        </tr>
      `;
      return;
    }

    state.categories.forEach((cat) => {
      const prodCount = state.products.filter(
        (p) => p.categoria && p.categoria.id === cat.id
      ).length;

      const acompCount = cat.acompanhamentos ? cat.acompanhamentos.length : 0;
      const acompNames = cat.acompanhamentos && acompCount > 0
        ? cat.acompanhamentos.map((a) => a.nome).join(', ')
        : '';

      const isEditing = state.editingCategoryId === cat.id;

      const tr = document.createElement('tr');
      if (isEditing) tr.className = 'is-row-editing';
      tr.title = `Clique para selecionar e gerenciar os acompanhamentos de "${cat.nome}"`;

      tr.innerHTML = `
        <td class="cat-col-name">
          <div class="cat-name-cell">
            <span class="cat-id-tag">#${cat.id}</span>
            <span class="cat-name-text">${escapeHtml(cat.nome)}</span>
          </div>
        </td>
        <td class="cat-col-prods" style="text-align: center;">
          <span class="cat-prod-count-pill ${prodCount > 0 ? 'has-items' : ''}">
            ${prodCount} ${prodCount === 1 ? 'prato' : 'pratos'}
          </span>
        </td>
        <td class="cat-col-acomps">
          ${
            acompCount > 0
              ? `<span class="cat-acomp-pill" title="${escapeHtml(acompNames)}">🥗 ${acompCount} ${acompCount === 1 ? 'opção' : 'opções'}</span>`
              : `<span class="cat-acomp-pill is-empty">Nenhum</span>`
          }
        </td>
        <td class="cat-col-actions">
          <div class="cat-actions-cell">
            <button type="button" class="btn-cat-action btn-edit" title="Editar nome e acompanhamentos">
              ✏️ Editar
            </button>
            <button type="button" class="btn-cat-action btn-delete" title="${
              prodCount > 0 ? 'Não é possível excluir categoria com pratos vinculados' : 'Excluir categoria'
            }" ${prodCount > 0 ? 'disabled' : ''}>
              🗑️ Excluir
            </button>
          </div>
        </td>
      `;

      // Clicar na linha seleciona a categoria e exibe os acompanhamentos
      tr.addEventListener('click', (e) => {
        if (e.target.closest('.btn-delete')) return;
        startEditCategory(cat);
      });

      // Evento Editar
      tr.querySelector('.btn-edit').addEventListener('click', (e) => {
        e.stopPropagation();
        startEditCategory(cat);
      });

      // Evento Excluir
      const deleteBtn = tr.querySelector('.btn-delete');
      if (!deleteBtn.disabled) {
        deleteBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          deleteCategory(cat);
        });
      }

      el.catTableBody.appendChild(tr);
    });
  }

  function startEditCategory(cat) {
    state.editingCategoryId = cat.id;
    el.catEditId.value = cat.id;
    el.catNomeInput.value = cat.nome;
    el.catFormActionTitle.textContent = `Editando Categoria: ${cat.nome}`;
    el.btnSubmitCatText.textContent = '✓ Salvar Alterações';
    el.btnCancelEditCat.style.display = 'inline-block';
    el.catFormBox.classList.add('is-editing');

    // Exibe a seção de acompanhamentos apenas quando uma categoria é clicada/selecionada
    if (el.catAcompSelectionSection) {
      el.catAcompSelectionSection.style.display = 'flex';
    }
    if (el.catAcompSectionTitle) {
      el.catAcompSectionTitle.textContent = `🥗 Acompanhamentos de "${cat.nome}"`;
    }

    // Popula acompanhamentos associados a esta categoria
    state.selectedAcompIdsForCat.clear();
    if (cat.acompanhamentos && Array.isArray(cat.acompanhamentos)) {
      cat.acompanhamentos.forEach((a) => state.selectedAcompIdsForCat.add(a.id));
    }
    renderCatAcompChips();

    renderCategoryManagementList();
    el.catNomeInput.focus();
    el.catNomeInput.select();

    if (el.catFormBox) {
      el.catFormBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function cancelEditCategory() {
    state.editingCategoryId = null;
    el.catEditId.value = '';
    el.catNomeInput.value = '';
    el.catFormActionTitle.textContent = 'Cadastrar Nova Categoria';
    el.btnSubmitCatText.textContent = '+ Adicionar Categoria';
    el.btnCancelEditCat.style.display = 'none';
    el.catFormBox.classList.remove('is-editing');
    state.selectedAcompIdsForCat.clear();
    
    // Oculta a lista de acompanhamentos quando nenhuma categoria está selecionada
    if (el.catAcompSelectionSection) {
      el.catAcompSelectionSection.style.display = 'none';
    }
    
    renderCatAcompChips();
    renderCategoryManagementList();
  }

  async function handleCategoryFormSubmit(e) {
    e.preventDefault();
    const nome = el.catNomeInput.value.trim();
    if (!nome) {
      showToast('Digite o nome da categoria.', 'error');
      return;
    }

    const payload = {
      nome: nome,
      acompanhamentos: Array.from(state.selectedAcompIdsForCat).map((id) => ({ id })),
    };

    if (state.editingCategoryId) {
      // Atualizar categoria existente (PUT)
      try {
        const response = await fetch(`/api/categorias/${state.editingCategoryId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.erro || 'Falha ao atualizar categoria.');
        }

        const catAtualizada = await response.json();
        
        // Atualiza no estado local
        const idx = state.categories.findIndex((c) => c.id === catAtualizada.id);
        if (idx !== -1) {
          state.categories[idx] = catAtualizada;
        }

        // Atualiza categoria nos produtos locais
        state.products.forEach((p) => {
          if (p.categoria && p.categoria.id === catAtualizada.id) {
            p.categoria = catAtualizada;
          }
        });

        showToast(`Categoria "${catAtualizada.nome}" atualizada com sucesso!`, 'success');
        cancelEditCategory();

        // Atualiza interfaces dependentes
        renderCategories();
        renderProducts();
        populateProductModalCategories();
      } catch (err) {
        console.error('Erro ao atualizar categoria:', err);
        showToast(err.message || 'Erro ao atualizar categoria.', 'error');
      }
    } else {
      // Criar nova categoria (POST)
      try {
        const response = await fetch('/api/categorias', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.erro || 'Falha ao cadastrar categoria.');
        }

        const novaCat = await response.json();
        state.categories.push(novaCat);

        showToast(`Categoria "${novaCat.nome}" adicionada com sucesso!`, 'success');
        el.catNomeInput.value = '';
        state.selectedAcompIdsForCat.clear();
        renderCatAcompChips();
        renderCategoryManagementList();

        // Atualiza interfaces dependentes
        renderCategories();
        populateProductModalCategories();
      } catch (err) {
        console.error('Erro ao criar categoria:', err);
        showToast(err.message || 'Erro ao criar categoria.', 'error');
      }
    }
  }

  async function deleteCategory(cat) {
    // Validação preventiva no frontend
    const prodCount = state.products.filter(
      (p) => p.categoria && p.categoria.id === cat.id
    ).length;

    if (prodCount > 0) {
      showToast(`A categoria "${cat.nome}" possui ${prodCount} produto(s) e não pode ser excluída.`, 'error');
      return;
    }

    if (!confirm(`Deseja realmente excluir a categoria "${cat.nome}"?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/categorias/${cat.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.erro || 'Falha ao excluir categoria.');
      }

      state.categories = state.categories.filter((c) => c.id !== cat.id);

      if (state.selectedCategoryId === cat.id) {
        state.selectedCategoryId = 'all';
      }

      showToast(`Categoria "${cat.nome}" excluída!`, 'success');
      renderCategoryManagementList();

      // Atualiza interfaces dependentes
      renderCategories();
      renderProducts();
      populateProductModalCategories();
    } catch (err) {
      console.error('Erro ao excluir categoria:', err);
      showToast(err.message || 'Erro ao excluir categoria.', 'error');
    }
  }

  // --- CONTROLE DA SIDEBAR RETRÁTIL & MOBILE DRAWER ---
  const SIDEBAR_STORAGE_KEY = 'donpepperoni_sidebar_collapsed';

  function toggleSidebar() {
    if (!el.appSidebar) return;
    if (window.innerWidth <= 860) {
      // Mobile: abre ou fecha drawer com backdrop
      const isOpen = el.appSidebar.classList.contains('mobile-open');
      if (isOpen) {
        closeMobileSidebar();
      } else {
        openMobileSidebar();
      }
    } else {
      // Desktop: recolhe ou expande a sidebar
      const isCollapsed = el.appSidebar.classList.toggle('collapsed');
      updateSidebarCollapseIcon(isCollapsed);
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, isCollapsed ? '1' : '0');
      } catch (e) {
        // ignore
      }
    }
  }

  function openMobileSidebar() {
    if (!el.appSidebar) return;
    el.appSidebar.classList.add('mobile-open');
    if (el.sidebarBackdrop) {
      el.sidebarBackdrop.classList.add('active');
    }
  }

  function closeMobileSidebar() {
    if (!el.appSidebar) return;
    el.appSidebar.classList.remove('mobile-open');
    if (el.sidebarBackdrop) {
      el.sidebarBackdrop.classList.remove('active');
    }
  }

  function updateSidebarCollapseIcon(isCollapsed) {
    if (el.sidebarCollapseIcon) {
      el.sidebarCollapseIcon.textContent = isCollapsed ? '▶' : '◀';
    }
    if (el.btnSidebarCollapse) {
      el.btnSidebarCollapse.title = isCollapsed ? 'Expandir Menu Lateral (▶)' : 'Recolher Menu Lateral (◀)';
    }
  }

  function initSidebarState() {
    try {
      if (window.innerWidth <= 860) {
        if (el.appSidebar) el.appSidebar.classList.remove('collapsed');
        return;
      }
      const savedPref = localStorage.getItem(SIDEBAR_STORAGE_KEY);
      const isCollapsed = savedPref !== null ? savedPref === '1' : window.innerWidth <= 1150;
      if (isCollapsed && el.appSidebar) {
        el.appSidebar.classList.add('collapsed');
        updateSidebarCollapseIcon(true);
      }
    } catch (e) {
      // ignore
    }
  }

  // --- NAVEGAÇÃO ENTRE TELAS (PDV / PEDIDOS) ---
  function switchTab(tab) {
    state.activeTab = tab;
    if (tab === 'pdv') {
      if (el.tabBtnPdv) el.tabBtnPdv.classList.add('active');
      if (el.tabBtnOrders) el.tabBtnOrders.classList.remove('active');
      if (el.sideNavPdv) el.sideNavPdv.classList.add('active');
      if (el.sideNavOrders) el.sideNavOrders.classList.remove('active');
      if (el.headerViewIcon) el.headerViewIcon.textContent = '🛒';
      if (el.headerViewTitle) el.headerViewTitle.textContent = 'Balcão / PDV';
      if (el.pdvView) el.pdvView.style.display = '';
      if (el.ordersViewSection) el.ordersViewSection.style.display = 'none';
      if (el.mobileCartBar && state.cart.length > 0) {
        el.mobileCartBar.style.display = 'flex';
      }
    } else {
      if (el.tabBtnPdv) el.tabBtnPdv.classList.remove('active');
      if (el.tabBtnOrders) el.tabBtnOrders.classList.add('active');
      if (el.sideNavPdv) el.sideNavPdv.classList.remove('active');
      if (el.sideNavOrders) el.sideNavOrders.classList.add('active');
      if (el.headerViewIcon) el.headerViewIcon.textContent = '📋';
      if (el.headerViewTitle) el.headerViewTitle.textContent = 'Pedidos Realizados';
      if (el.pdvView) el.pdvView.style.display = 'none';
      if (el.ordersViewSection) el.ordersViewSection.style.display = 'block';
      if (el.mobileCartBar) {
        el.mobileCartBar.style.display = 'none';
      }
      loadOrders();
    }
    closeMobileSidebar();
  }

  function toDateInputValue(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function getOrdersDateLimits(preset) {
    const now = new Date();
    const todayStr = toDateInputValue(now);

    if (preset === 'TODAY') {
      return { start: todayStr, end: todayStr };
    } else if (preset === 'YESTERDAY') {
      const y = new Date();
      y.setDate(y.getDate() - 1);
      const yStr = toDateInputValue(y);
      return { start: yStr, end: yStr };
    } else if (preset === 'LAST_7_DAYS') {
      const past7 = new Date();
      past7.setDate(past7.getDate() - 6);
      return { start: toDateInputValue(past7), end: todayStr };
    } else if (preset === 'THIS_MONTH') {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      return { start: toDateInputValue(firstDay), end: todayStr };
    } else if (preset === 'CUSTOM') {
      return {
        start: el.ordersDateStart ? el.ordersDateStart.value || null : null,
        end: el.ordersDateEnd ? el.ordersDateEnd.value || null : null
      };
    }
    // 'ALL'
    return { start: null, end: null };
  }

  // --- CARREGAR PEDIDOS REALIZADOS (API COM SUPORTE A FILTRO DE DATA) ---
  async function loadOrders() {
    try {
      const { start, end } = getOrdersDateLimits(state.ordersDatePreset);
      let url = '/api/vendas';
      const params = new URLSearchParams();
      if (start) params.append('dataInicio', start);
      if (end) params.append('dataFim', end);
      const qs = params.toString();
      if (qs) url += `?${qs}`;

      const res = await fetch(url);
      if (res.ok) {
        state.orders = await res.json();
        if (el.badgeOrdersCount) el.badgeOrdersCount.textContent = state.orders.length;
        if (el.sideOrdersBadge) el.sideOrdersBadge.textContent = state.orders.length;
        renderOrdersTable();
      }
    } catch (err) {
      console.error('Erro ao carregar pedidos:', err);
    }
  }

  // --- ATUALIZAR MÉTRICAS / KPIS (DINÂMICO CONFORME FILTROS APLICADOS) ---
  function updateKPIs(ordersList) {
    const list = ordersList != null ? ordersList : state.orders;
    const totalCount = list.length;
    let totalRev = 0;
    let countedOrders = 0;
    const paymentCounts = {};

    const statusFilter = state.ordersStatusFilter || 'ALL';
    const isPendenteFilter = statusFilter === 'PENDENTE';
    const isCanceladoFilter = statusFilter === 'CANCELADO';
    const isFinalizadoFilter = statusFilter === 'FINALIZADO';

    list.forEach((o) => {
      // Inclui todos os pedidos da lista no valor total (inclusive cancelados e pendentes)
      const val = parseFloat(o.valorTotal) || 0;
      totalRev += val;
      countedOrders++;

      if (o.formaPagamento && o.formaPagamento.trim()) {
        paymentCounts[o.formaPagamento] = (paymentCounts[o.formaPagamento] || 0) + 1;
      } else if (isPendenteFilter) {
        paymentCounts['Aguardando Caixa'] = (paymentCounts['Aguardando Caixa'] || 0) + 1;
      } else if (isCanceladoFilter) {
        paymentCounts['Cancelado'] = (paymentCounts['Cancelado'] || 0) + 1;
      }
    });

    const avgTicket = countedOrders > 0 ? totalRev / countedOrders : 0;

    let topPayment = '-';
    let maxCount = 0;
    for (const [method, count] of Object.entries(paymentCounts)) {
      if (count > maxCount) {
        maxCount = count;
        topPayment = `${method} (${count})`;
      }
    }

    if (el.kpiTotalRevenue) el.kpiTotalRevenue.textContent = formatMoney(totalRev);
    if (el.kpiTotalOrders) el.kpiTotalOrders.textContent = totalCount;
    if (el.kpiAvgTicket) el.kpiAvgTicket.textContent = formatMoney(avgTicket);
    if (el.kpiTopPayment) el.kpiTopPayment.textContent = topPayment;

    // Atualiza o rótulo do card de faturamento conforme o filtro de status
    if (el.kpiLabelRevenue) {
      if (isPendenteFilter) {
        el.kpiLabelRevenue.textContent = 'Total a Receber (Pendente)';
      } else if (isCanceladoFilter) {
        el.kpiLabelRevenue.textContent = 'Total Cancelado';
      } else {
        el.kpiLabelRevenue.textContent = 'Faturamento Total';
      }
    }

    // Atualiza o rótulo de pedidos se houver algum filtro ativo (busca, pagamento ou status)
    if (el.kpiLabelOrders) {
      const hasFilter = (state.ordersSearchQuery && state.ordersSearchQuery.trim()) ||
                        (state.ordersPaymentFilter && state.ordersPaymentFilter !== 'ALL') ||
                        (state.ordersStatusFilter && state.ordersStatusFilter !== 'ALL');
      el.kpiLabelOrders.textContent = hasFilter ? 'Pedidos Filtrados' : 'Pedidos Realizados';
    }
  }

  // --- RENDERIZAR TABELA DE PEDIDOS ---
  function renderOrdersTable() {
    el.ordersTableBody.innerHTML = '';

    const query = state.ordersSearchQuery.trim().toLowerCase();
    const payFilter = state.ordersPaymentFilter;
    const statusFilter = state.ordersStatusFilter;

    const filtered = state.orders.filter((order) => {
      const senhaStr = (order.id % 1000).toString().padStart(3, '0');
      const idStr = String(order.id);
      const cpfStr = (order.cpfCnpj || '').toLowerCase();
      const nomeStr = (order.nomeCliente || '').toLowerCase();
      const mesaStr = (order.mesaComanda || '').toLowerCase();

      const matchSearch =
        !query ||
        idStr.includes(query) ||
        senhaStr.includes(query) ||
        cpfStr.includes(query) ||
        nomeStr.includes(query) ||
        mesaStr.includes(query) ||
        (order.itens &&
          order.itens.some((it) => it.produto && it.produto.nome.toLowerCase().includes(query)));

      const matchPay = payFilter === 'ALL' || order.formaPagamento === payFilter;
      const matchStatus = statusFilter === 'ALL' || (order.status || 'FINALIZADO') === statusFilter;

      return matchSearch && matchPay && matchStatus;
    });

    // Atualiza os KPIs instantaneamente com a lista filtrada (busca, pagamento, status ou período)
    updateKPIs(filtered);

    const isCozinha = isCozinhaUser();
    const isAtendente = isAtendenteUser();

    // Controle de visibilidade dos cabeçalhos da tabela
    //if (el.thOrderStatus) el.thOrderStatus.style.display = isCozinha ? 'none' : '';
    if (el.thOrderPayment) el.thOrderPayment.style.display = isCozinha ? 'none' : '';
    if (el.thSortTotal) el.thSortTotal.style.display = isCozinha ? 'none' : '';
    if (el.thOrderActions) el.thOrderActions.style.display = isCozinha ? 'none' : '';

    if (filtered.length === 0) {
      el.emptyOrdersState.style.display = 'flex';
      return;
    }

    // Ordenação interativa (Data • Hora, Total ou Senha/ID)
    filtered.sort((a, b) => {
      let valA, valB;
      if (state.ordersSortColumn === 'total') {
        valA = Number(a.valorTotal) || 0;
        valB = Number(b.valorTotal) || 0;
      } else if (state.ordersSortColumn === 'id') {
        valA = Number(a.id) || 0;
        valB = Number(b.id) || 0;
      } else {
        // Padrão: dataHora
        valA = new Date(a.dataHora || 0).getTime();
        valB = new Date(b.dataHora || 0).getTime();
      }

      if (valA < valB) return state.ordersSortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return state.ordersSortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    el.emptyOrdersState.style.display = 'none';

    filtered.forEach((order) => {
      const tr = document.createElement('tr');

      // Senha e ID
      const senhaNum = (order.id % 1000).toString().padStart(3, '0');

      // Data e Hora
      const dt = new Date(order.dataHora || Date.now());
      const day = String(dt.getDate()).padStart(2, '0');
      const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
      const month = months[dt.getMonth()];
      const hours = String(dt.getHours()).padStart(2, '0');
      const mins = String(dt.getMinutes()).padStart(2, '0');
      const dateFormatted = `${day}/${month} • ${hours}:${mins}`;

      // Cliente / Mesa / Chamada
      let clientCellHtml = '';
      const hasMesa = order.mesaComanda && order.mesaComanda.trim();
      const hasNome = order.nomeCliente && order.nomeCliente.trim();
      const hasCpf = order.cpfCnpj && order.cpfCnpj.trim();

      if (hasMesa || hasNome || hasCpf) {
        let parts = [];
        if (hasMesa) {
          parts.push(`<div class="order-mesa-tag">🪑 ${escapeHtml(order.mesaComanda)}</div>`);
        }
        if (hasNome) {
          parts.push(`<span class="order-client-call-name">📢 ${escapeHtml(order.nomeCliente)}</span>`);
        }
        if (hasCpf) {
          parts.push(`<span class="order-client-doc">${escapeHtml(order.cpfCnpj)}</span>`);
        }
        clientCellHtml = parts.join('');
      } else {
        clientCellHtml = '<span style="color: var(--text-muted);">-</span>';
      }

      // Itens
      let itemsHtml = '';
      if (order.itens && order.itens.length > 0) {
        itemsHtml = order.itens
          .map((it) => {
            const prodName = it.produto ? it.produto.nome : 'Item';
            const obs = it.obsTexto ? `<span class="order-item-inline-obs">${escapeHtml(it.obsTexto)}</span>` : '';
            return `
              <div class="order-item-inline">
                <span class="order-item-inline-qty">${it.quantidade}x</span>
                <span class="order-item-inline-name">${escapeHtml(prodName)}</span>
                ${obs}
              </div>
            `;
          })
          .join('');
      } else {
        itemsHtml = '<span style="color: var(--text-muted);">Nenhum item</span>';
      }

      // Status da Venda
      const statusOrder = order.status || 'FINALIZADO';
      let statusBadgeHtml = '';
      if (statusOrder === 'PENDENTE') {
        statusBadgeHtml = `<span class="badge-status badge-status-pendente">🕒 Pendente</span>`;
      } else if (statusOrder === 'CANCELADO') {
        statusBadgeHtml = `<span class="badge-status badge-status-cancelado">❌ Cancelado</span>`;
      } else {
        statusBadgeHtml = `<span class="badge-status badge-status-pago">✅ Pago</span>`;
      }

      // Badge / Célula Pagamento
      let payCellHtml = '';
      if (statusOrder === 'PENDENTE') {
        payCellHtml = '<span style="color: #fbbf24; font-size: 0.8rem; font-weight: 600;">Aguardando Caixa</span>';
      } else if (statusOrder === 'CANCELADO') {
        payCellHtml = '<span style="color: var(--text-muted); font-size: 0.8rem;">Cancelado</span>';
      } else {
        let payClass = 'pix';
        let payIcon = '⚡';
        const fp = (order.formaPagamento || '').toLowerCase();
        if (fp.includes('crédito') || fp.includes('credito')) {
          payClass = 'credito';
          payIcon = '💳';
        } else if (fp.includes('débito') || fp.includes('debito')) {
          payClass = 'debito';
          payIcon = '🏦';
        } else if (fp.includes('dinheiro')) {
          payClass = 'dinheiro';
          payIcon = '💵';
        }
        payCellHtml = `<span class="badge-pay ${payClass}">${payIcon} ${order.formaPagamento || 'Outro'}</span>`;
      }

      const discountTag = (order.desconto && order.desconto > 0)
        ? `<div class="order-discount-subtag" style="font-size: 0.72rem; color: var(--emerald); font-weight: 600;">Desc: -${formatMoney(order.desconto)}</div>`
        : '';

      tr.className = `order-row-item order-row-${statusOrder.toLowerCase()}`;

      tr.innerHTML = `
        <td class="td-ticket">
          <div class="order-ticket-cell">
            <span class="order-ticket-num">#${senhaNum}</span>
            <span class="order-ticket-id">ID: ${order.id}</span>
          </div>
        </td>
        <td class="td-date">
          <span class="order-date-cell">${dateFormatted}</span>
        </td>
        <td class="td-client">
          <div class="order-client-cell">${clientCellHtml}</div>
        </td>
        <td class="td-items">
          <div class="order-items-cell">
            ${itemsHtml}
          </div>
        </td>
        <td class="td-status">
          ${statusBadgeHtml}
        </td>
		${!isCozinha ? `
		<td class="td-payment">
          ${payCellHtml}
        </td>
        <td class="td-total">
          <span class="order-total-mobile-title">Total:</span>
          <span class="order-total-cell">${formatMoney(order.valorTotal)}</span>
          ${discountTag}
        </td>
        <td class="td-actions" style="text-align: center;">
          <div class="table-actions-wrap">
            ${statusOrder === 'PENDENTE' ? `
              ${!isAtendente ? `
              <button type="button" class="btn-action-sm btn-action-pay" title="Receber Pagamento e Finalizar Venda">
                <span>💲</span> Receber
              </button>
              ` : ''}
              <button type="button" class="btn-action-sm btn-edit-order" title="Editar Pedido">
                <span>✏️</span> Editar
              </button>
              <button type="button" class="btn-action-sm btn-action-cancel" title="Cancelar Pedido">
                <span>🚫</span>
              </button>
            ` : statusOrder === 'CANCELADO' ? `
              <button type="button" class="btn-action-sm btn-edit-order" title="Ver Detalhes do Pedido">
                <span>👁️</span> Detalhes
              </button>
            ` : `
              <button type="button" class="btn-action-sm btn-edit-order" title="Editar Pedido">
                <span>✏️</span> Editar
              </button>
              <button type="button" class="btn-action-sm btn-reprint-receipt" title="Reimprimir Cupom">
                <span>🖨️</span> Cupom
              </button>
            `}
          </div>
        </td>
        ` : ''}
      `;

      if (!isCozinha) {
        const btnPay = tr.querySelector('.btn-action-pay');
        if (btnPay) {
          btnPay.addEventListener('click', () => openReceivePaymentModal(order));
        }

        const btnCancelOrder = tr.querySelector('.btn-action-cancel');
        if (btnCancelOrder) {
          btnCancelOrder.addEventListener('click', () => openCancelOrderModal(order));
        }

        const btnEdit = tr.querySelector('.btn-edit-order');
        if (btnEdit) {
          btnEdit.addEventListener('click', () => openEditOrderModal(order));
        }

        const btnReprint = tr.querySelector('.btn-reprint-receipt');
        if (btnReprint) {
          btnReprint.addEventListener('click', () => displayReceipt(order));
        }
      }

      el.ordersTableBody.appendChild(tr);
    });
  }

  // --- MODAL DE RECEBIMENTO PELO CAIXA ---
  function openReceivePaymentModal(order) {
    state.pendingOrderToReceive = order;
    state.receiveSelectedPaymentMethod = 'PIX';

    const senhaNum = (order.id % 1000).toString().padStart(3, '0');
    if (el.receiveModalTitle) {
      el.receiveModalTitle.textContent = `💲 Receber Pedido #${senhaNum}`;
    }
    if (el.receiveOrderTicket) el.receiveOrderTicket.textContent = `#${senhaNum}`;
    if (el.receiveOrderId) el.receiveOrderId.textContent = `ID: ${order.id}`;

    if (el.receiveOrderMesa) {
      if (order.mesaComanda && order.mesaComanda.trim()) {
        el.receiveOrderMesa.textContent = `🪑 ${order.mesaComanda}`;
        el.receiveOrderMesa.style.display = 'inline-block';
      } else {
        el.receiveOrderMesa.style.display = 'none';
      }
    }

    if (el.receiveOrderClient) {
      el.receiveOrderClient.textContent = order.nomeCliente ? `Cliente: ${order.nomeCliente}` : 'Cliente não informado';
    }

    if (el.receiveOrderDocLine) {
      if (order.cpfCnpj && order.cpfCnpj.trim()) {
        el.receiveOrderDoc.textContent = order.cpfCnpj;
        el.receiveOrderDocLine.style.display = 'block';
      } else {
        el.receiveOrderDocLine.style.display = 'none';
      }
    }

    // Renderiza itens do pedido no modal de recebimento
    if (el.receiveItemsList) {
      el.receiveItemsList.innerHTML = '';
      let subtotal = 0;
      if (order.itens && order.itens.length > 0) {
        order.itens.forEach((it) => {
          const prodName = it.produto ? it.produto.nome : 'Item';
          const precoUnit = Number(it.precoUnitario) || 0;
          const totalItem = precoUnit * (it.quantidade || 1);
          subtotal += totalItem;

          const row = document.createElement('div');
          row.className = 'receive-item-row';
          row.innerHTML = `
            <div class="receive-item-name-wrap">
              <span class="receive-item-main">${it.quantidade}x ${escapeHtml(prodName)}</span>
              ${it.obsTexto ? `<span class="receive-item-obs">${escapeHtml(it.obsTexto)}</span>` : ''}
            </div>
            <span class="receive-item-price">${formatMoney(totalItem)}</span>
          `;
          el.receiveItemsList.appendChild(row);
        });
      }
    }

    const currentDiscount = Number(order.desconto) || 0;
    if (el.receiveInputDiscount) {
      el.receiveInputDiscount.value = currentDiscount > 0 ? currentDiscount : '';
    }

    // Seleciona PIX por padrão
    if (el.receivePaymentButtons) {
      el.receivePaymentButtons.forEach((b) => {
        b.classList.toggle('active', b.dataset.method === 'PIX');
      });
    }
    if (el.receiveCashWrap) el.receiveCashWrap.style.display = 'none';
    if (el.inputCashReceived) el.inputCashReceived.value = '';
    if (el.receiveCashChange) el.receiveCashChange.textContent = formatMoney(0);

    updateReceiveModalTotals();

    if (el.modalReceivePayment) {
      el.modalReceivePayment.style.display = 'flex';
    }
  }

  function updateReceiveModalTotals() {
    const order = state.pendingOrderToReceive;
    if (!order) return;

    let subtotal = 0;
    if (order.itens) {
      order.itens.forEach(it => {
        subtotal += (Number(it.precoUnitario) || 0) * (it.quantidade || 1);
      });
    }

    const rawDiscount = el.receiveInputDiscount ? parseFloat(el.receiveInputDiscount.value) || 0 : 0;
    const discount = Math.min(subtotal, Math.max(0, rawDiscount));
    const total = Math.max(0, subtotal - discount);

    if (el.receiveSubtotalVal) el.receiveSubtotalVal.textContent = formatMoney(subtotal);

    if (discount > 0) {
      if (el.receiveDiscountLine) el.receiveDiscountLine.style.display = 'flex';
      if (el.receiveDiscountVal) el.receiveDiscountVal.textContent = `- ${formatMoney(discount)}`;
    } else {
      if (el.receiveDiscountLine) el.receiveDiscountLine.style.display = 'none';
    }

    if (el.receiveTotalVal) el.receiveTotalVal.textContent = formatMoney(total);

    // Se estiver em Dinheiro, calcula o troco
    if (state.receiveSelectedPaymentMethod === 'Dinheiro') {
      const cashReceived = el.inputCashReceived ? parseFloat(el.inputCashReceived.value) || 0 : 0;
      const change = Math.max(0, cashReceived - total);
      if (el.receiveCashChange) {
        el.receiveCashChange.textContent = formatMoney(change);
      }
    }
  }

  function closeReceivePaymentModal() {
    if (el.modalReceivePayment) {
      el.modalReceivePayment.style.display = 'none';
    }
    state.pendingOrderToReceive = null;
  }

  async function confirmReceivePayment() {
    const order = state.pendingOrderToReceive;
    if (!order) return;

    const rawDiscount = el.receiveInputDiscount ? parseFloat(el.receiveInputDiscount.value) || 0 : 0;
    const payload = {
      formaPagamento: state.receiveSelectedPaymentMethod,
      desconto: Math.max(0, rawDiscount),
    };

    if (el.btnConfirmPaymentSubmit) {
      el.btnConfirmPaymentSubmit.disabled = true;
      el.btnConfirmPaymentSubmit.innerHTML = '<span>⏳</span> Processando...';
    }

    try {
      const res = await fetch(`/api/vendas/${order.id}/finalizar`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error('Falha ao finalizar o recebimento');
      }

      const vendaFinalizada = await res.json();
      closeReceivePaymentModal();
      showToast(`Pedido #${(order.id % 1000).toString().padStart(3, '0')} recebido com sucesso!`, 'success');

      // Emite o cupom térmico no caixa com disparo automático
      displayReceipt(vendaFinalizada, true);

      // Recarrega a tabela de pedidos e métricas
      loadOrders();
    } catch (err) {
      console.error('Erro ao finalizar recebimento:', err);
      showToast('Erro ao finalizar recebimento do pedido.', 'error');
    } finally {
      if (el.btnConfirmPaymentSubmit) {
        el.btnConfirmPaymentSubmit.disabled = false;
        el.btnConfirmPaymentSubmit.innerHTML = '<span>✅</span> Confirmar Recebimento <span class="confirm-doc-suffix">& Emitir Cupom</span>';
      }
    }
  }

  // --- MODAL DE CANCELAMENTO DE PEDIDO PENDENTE ---
  function openCancelOrderModal(order) {
    state.orderToCancel = order;
    const senhaNum = (order.id % 1000).toString().padStart(3, '0');
    if (el.cancelOrderModalTitle) {
      el.cancelOrderModalTitle.textContent = `Cancelar Pedido #${senhaNum}?`;
    }
    if (el.cancelOrderModalMessage) {
      el.cancelOrderModalMessage.innerHTML = `Deseja realmente cancelar o pedido <strong>#${senhaNum} (ID: ${order.id})</strong> no valor de <strong>${formatMoney(order.valorTotal)}</strong>? Esta ação marcará o pedido como cancelado.`;
    }
    if (el.modalConfirmCancelOrder) {
      el.modalConfirmCancelOrder.style.display = 'flex';
    }
  }

  function closeCancelOrderModal() {
    if (el.modalConfirmCancelOrder) {
      el.modalConfirmCancelOrder.style.display = 'none';
    }
    state.orderToCancel = null;
  }

  async function executeCancelOrder() {
    const order = state.orderToCancel;
    if (!order) return;

    try {
      const res = await fetch(`/api/vendas/${order.id}/cancelar`, {
        method: 'PUT'
      });

      if (!res.ok) throw new Error('Falha ao cancelar o pedido');

      closeCancelOrderModal();
      showToast(`Pedido #${(order.id % 1000).toString().padStart(3, '0')} cancelado.`, 'info');
      loadOrders();
    } catch (err) {
      console.error('Erro ao cancelar pedido:', err);
      showToast('Erro ao cancelar o pedido.', 'error');
    }
  }

  // --- GESTÃO E EDIÇÃO DE PEDIDOS REALIZADOS ---
  function openEditOrderModal(order) {
    if (!order) return;

    // Clona o pedido para o estado de edição
    state.editingOrder = {
      id: order.id,
      nomeCliente: order.nomeCliente || '',
      cpfCnpj: order.cpfCnpj || '',
      mesaComanda: order.mesaComanda || '',
      status: order.status || 'FINALIZADO',
      formaPagamento: order.formaPagamento || 'PIX',
      desconto: order.desconto != null ? Number(order.desconto) : 0,
      itens: (order.itens || []).map((it) => ({
        product: it.produto,
        quantity: it.quantidade || 1,
        unitPrice: Number(it.precoUnitario != null ? it.precoUnitario : (it.produto ? it.produto.precoBase : 0)),
        obsTexto: it.obsTexto || '',
        funcionario: !!it.funcionario,
      })),
    };

    state.editingOrderPaymentMethod = state.editingOrder.formaPagamento;

    // Atualiza cabeçalho do modal
    const senhaNum = (order.id % 1000).toString().padStart(3, '0');
    if (el.editOrderModalTitle) {
      el.editOrderModalTitle.textContent = `✏️ Editar Pedido #${senhaNum} (ID: ${order.id})`;
    }

    // Preenche campos
    if (el.editOrderClientName) el.editOrderClientName.value = state.editingOrder.nomeCliente;
    if (el.editOrderMesaComanda) el.editOrderMesaComanda.value = state.editingOrder.mesaComanda;
    if (el.editOrderStatus) el.editOrderStatus.value = state.editingOrder.status;
    if (el.editOrderCpfCnpj) el.editOrderCpfCnpj.value = state.editingOrder.cpfCnpj;
    if (el.editOrderDiscount) {
      el.editOrderDiscount.value = state.editingOrder.desconto > 0 ? state.editingOrder.desconto : '';
    }

    // Atualiza seletor de forma de pagamento
    updateEditPaymentSelection(state.editingOrderPaymentMethod);

    // Popula o select de produtos para adicionar ao pedido
    populateEditProductSelect();

    // Renderiza a lista de itens
    renderEditOrderItems();

    // Exibe o modal
    if (el.modalEditOrder) el.modalEditOrder.style.display = 'flex';
  }

  function closeEditOrderModal() {
    state.editingOrder = null;
    if (el.modalEditOrder) el.modalEditOrder.style.display = 'none';
  }

  function updateEditPaymentSelection(method) {
    state.editingOrderPaymentMethod = method;
    if (el.editPaymentOptions) {
      el.editPaymentOptions.querySelectorAll('.btn-edit-pay').forEach((btn) => {
        if (btn.dataset.method === method) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });
    }
  }

  function populateEditProductSelect() {
    if (!el.editAddProductSelect) return;
    el.editAddProductSelect.innerHTML = '<option value="">+ Selecione um produto para acrescentar ao pedido...</option>';
    state.products.forEach((prod) => {
      const opt = document.createElement('option');
      opt.value = prod.id;
      opt.textContent = `${prod.nome} — ${formatMoney(prod.precoBase)}`;
      el.editAddProductSelect.appendChild(opt);
    });
  }

  function renderEditOrderItems() {
    if (!state.editingOrder || !el.editOrderItemsList) return;

    el.editOrderItemsList.innerHTML = '';
    const items = state.editingOrder.itens;
    const totalCount = items.reduce((sum, it) => sum + it.quantity, 0);
    if (el.editOrderItemsCount) {
      el.editOrderItemsCount.textContent = `${totalCount} ${totalCount === 1 ? 'item' : 'itens'}`;
    }

    if (items.length === 0) {
      el.editOrderItemsList.innerHTML = `
        <div style="text-align: center; padding: 1.5rem; color: var(--rose); font-size: 0.85rem; font-weight: 600;">
          ⚠️ O pedido não pode ficar sem itens. Adicione ao menos um produto abaixo.
        </div>
      `;
      calculateEditOrderTotals();
      return;
    }

    items.forEach((item, index) => {
      const itemSubtotal = item.unitPrice * item.quantity;
      const row = document.createElement('div');
      row.className = 'edit-item-row';

      row.innerHTML = `
        <div class="edit-item-main-line">
          <div class="edit-item-title-wrap">
            <div class="edit-item-name">${escapeHtml(item.product ? item.product.nome : 'Produto')}</div>
            <div class="edit-item-unit-price">${formatMoney(item.unitPrice)} un.</div>
          </div>
          <div class="edit-item-actions">
            ${
              item.product && item.product.funcionario
                ? `
              <button type="button" class="btn-item-func ${item.funcionario ? 'active' : ''} btn-edit-item-func" data-idx="${index}" title="Aplicar desconto de funcionário (-R$ 2,00 por unidade)">
                👤 Func. ${item.funcionario ? `✓ (-${formatMoney(item.quantity * 2.0)})` : '(-R$ 2)'}
              </button>
            `
                : ''
            }
            <div class="edit-qty-ctrl">
              <button type="button" class="edit-qty-btn btn-edit-minus" data-idx="${index}">-</button>
              <span class="edit-qty-val">${item.quantity}</span>
              <button type="button" class="edit-qty-btn btn-edit-plus" data-idx="${index}">+</button>
            </div>
            <div class="edit-item-subtotal">${formatMoney(itemSubtotal)}</div>
            <button type="button" class="btn-remove-edit-item" data-idx="${index}" title="Remover item do pedido">&times;</button>
          </div>
        </div>
        <input type="text" class="edit-item-obs-input" data-idx="${index}" placeholder="Observação do item (ex: Sem cebola, Molho branco...)" value="${escapeHtml(item.obsTexto || '')}">
      `;

      row.querySelector('.btn-edit-minus').addEventListener('click', () => changeEditItemQuantity(index, -1));
      row.querySelector('.btn-edit-plus').addEventListener('click', () => changeEditItemQuantity(index, 1));
      row.querySelector('.btn-remove-edit-item').addEventListener('click', () => askRemoveEditItem(index));

      const btnEditFunc = row.querySelector('.btn-edit-item-func');
      if (btnEditFunc) {
        btnEditFunc.addEventListener('click', () => {
          item.funcionario = !item.funcionario;
          const funcDiscount = state.editingOrder.itens.reduce((sum, it) => sum + (it.funcionario ? (it.quantity * 2.0) : 0), 0);
          if (el.editOrderDiscount) {
            el.editOrderDiscount.value = funcDiscount > 0 ? funcDiscount.toFixed(2) : '';
          }
          renderEditOrderItems();
        });
      }
      row.querySelector('.edit-item-obs-input').addEventListener('input', (e) => {
        item.obsTexto = e.target.value;
      });

      el.editOrderItemsList.appendChild(row);
    });

    calculateEditOrderTotals();
  }

  function changeEditItemQuantity(index, delta) {
    if (!state.editingOrder || !state.editingOrder.itens[index]) return;
    const item = state.editingOrder.itens[index];
    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      askRemoveEditItem(index);
    } else {
      item.quantity = newQty;
      renderEditOrderItems();
    }
  }

  function removeEditItem(index) {
    if (!state.editingOrder || !state.editingOrder.itens[index]) return;
    state.editingOrder.itens.splice(index, 1);
    renderEditOrderItems();
  }

  function handleAddProductToEditOrder() {
    if (!state.editingOrder) return;
    const prodId = Number(el.editAddProductSelect.value);
    if (!prodId) {
      showToast('Selecione um produto para adicionar.', 'info');
      return;
    }

    const prod = state.products.find((p) => p.id === prodId);
    if (!prod) return;

    // Se o produto já existir no pedido em edição, aumenta a quantidade
    const existing = state.editingOrder.itens.find((it) => it.product && it.product.id === prodId);
    if (existing) {
      existing.quantity += 1;
    } else {
      state.editingOrder.itens.push({
        product: prod,
        quantity: 1,
        unitPrice: Number(prod.precoBase),
        obsTexto: '',
      });
    }

    el.editAddProductSelect.value = '';
    renderEditOrderItems();
  }

  function calculateEditOrderTotals() {
    if (!state.editingOrder) return;
    const subtotal = state.editingOrder.itens.reduce((sum, it) => sum + (it.unitPrice * it.quantity), 0);
    const rawDiscount = el.editOrderDiscount ? parseFloat(el.editOrderDiscount.value) || 0 : 0;
    const discount = Math.max(0, rawDiscount);
    const finalDiscount = Math.min(subtotal, discount);
    const total = Math.max(0, subtotal - finalDiscount);

    if (el.editSummarySubtotal) el.editSummarySubtotal.textContent = formatMoney(subtotal);

    if (finalDiscount > 0) {
      if (el.editRowDiscount) el.editRowDiscount.style.display = 'flex';
      if (el.editSummaryDiscount) el.editSummaryDiscount.textContent = `- ${formatMoney(finalDiscount)}`;
    } else {
      if (el.editRowDiscount) el.editRowDiscount.style.display = 'none';
    }

    if (el.editSummaryTotal) el.editSummaryTotal.textContent = formatMoney(total);
  }

  async function submitEditOrder() {
    if (!state.editingOrder) return;

    if (state.editingOrder.itens.length === 0) {
      showToast('Adicione ao menos um item ao pedido antes de salvar.', 'error');
      return;
    }

    el.btnSaveEditOrder.disabled = true;
    el.btnSaveEditOrder.innerHTML = '<span>⏳</span> Salvando...';

    const subtotal = state.editingOrder.itens.reduce((sum, it) => sum + (it.unitPrice * it.quantity), 0);
    const rawDiscount = el.editOrderDiscount ? parseFloat(el.editOrderDiscount.value) || 0 : 0;
    const finalDiscount = Math.min(subtotal, Math.max(0, rawDiscount));

    const payload = {
      formaPagamento: state.editingOrderPaymentMethod,
      cpfCnpj: el.editOrderCpfCnpj ? el.editOrderCpfCnpj.value.trim() || null : null,
      nomeCliente: el.editOrderClientName ? el.editOrderClientName.value.trim() || null : null,
      mesaComanda: el.editOrderMesaComanda ? el.editOrderMesaComanda.value.trim() || null : null,
      status: el.editOrderStatus ? el.editOrderStatus.value : (state.editingOrder.status || 'FINALIZADO'),
      desconto: finalDiscount,
      itens: state.editingOrder.itens.map((it) => ({
        produto: { id: it.product.id },
        quantidade: it.quantity,
        precoUnitario: it.unitPrice,
        obsTexto: it.obsTexto ? it.obsTexto.trim() : null,
        funcionario: !!it.funcionario,
      })),
    };

    try {
      const response = await fetch(`/api/vendas/${state.editingOrder.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Erro ao salvar pedido: ${response.status}`);
      }

      const vendaAtualizada = await response.json();
      const senhaNum = (vendaAtualizada.id % 1000).toString().padStart(3, '0');
      showToast(`Pedido #${senhaNum} atualizado com sucesso!`, 'success');

      closeEditOrderModal();

      // Recarrega lista de pedidos e atualiza tabela e KPIs
      await loadOrders();
    } catch (err) {
      console.error('Erro ao atualizar pedido:', err);
      showToast('Erro ao atualizar o pedido. Verifique o servidor.', 'error');
    } finally {
      el.btnSaveEditOrder.disabled = false;
      el.btnSaveEditOrder.innerHTML = '<span>💾</span> Salvar Alterações';
    }
  }

  // ==========================================================================
  // AUTENTICAÇÃO, CONTROLE DE SESSÃO E PERMISSÕES DE MENUS (RBAC)
  // ==========================================================================
  const AUTH_STORAGE_KEY = 'donpepperoni_auth_user';

  function hasPermission(menuChave) {
    if (!state.currentUser || !state.currentUser.permissoes) return false;
    return state.currentUser.permissoes.includes(menuChave);
  }

  function isCozinhaUser() {
    if (!state.currentUser) return false;
    const gNome = (state.currentUser.grupoNome || '').trim().toLowerCase();
    return gNome === 'cozinha';
  }

  function isAtendenteUser() {
    if (!state.currentUser) return false;
    const gNome = (state.currentUser.grupoNome || '').trim().toLowerCase();
    return gNome === 'atendente';
  }

  function isCaixaOrAdminUser() {
    if (!state.currentUser) return true;
    const gNome = (state.currentUser.grupoNome || '').trim().toLowerCase();
    return gNome.includes('admin') || gNome.includes('caixa');
  }

  function applyUserPermissions() {
    if (!state.currentUser) return;

    // Atualiza o perfil no cabeçalho
    if (el.userBadgeName) el.userBadgeName.textContent = state.currentUser.nome || 'Operador';
    if (el.userBadgeRole) el.userBadgeRole.textContent = state.currentUser.grupoNome || 'ACESSO';
    if (el.userProfileBadge) el.userProfileBadge.style.display = 'inline-flex';

    const isCozinha = isCozinhaUser();
    const isAtendente = isAtendenteUser();
    const isCaixaOrAdmin = isCaixaOrAdminUser();

    // Visibilidade dos cards de KPI e filtros de pedidos para Cozinha e Atendente
    const hideFinancialKpis = isCozinha || isAtendente;
    if (el.kpiCardRevenue) el.kpiCardRevenue.style.display = hideFinancialKpis ? 'none' : 'flex';
    if (el.kpiCardAvgTicket) el.kpiCardAvgTicket.style.display = hideFinancialKpis ? 'none' : 'flex';
    if (el.kpiCardTopPayment) el.kpiCardTopPayment.style.display = hideFinancialKpis ? 'none' : 'flex';
    if (el.ordersPaymentFilter) el.ordersPaymentFilter.style.display = isCozinha ? 'none' : 'inline-block';
    if (el.btnGenerateTestData) el.btnGenerateTestData.style.display = hideFinancialKpis ? 'none' : 'inline-flex';

    // Regras específicas do PDV:
    // - Para ATENDENTE: tira o pedido e envia para a cozinha/caixa aguardando pagamento.
    //   Campos de pagamento e botão de finalizar venda imediata ficam ocultos.
    // - Para CAIXA ou ADMINISTRADOR: tem a opção expressa de JÁ FINALIZAR A VENDA no momento da venda (btnSubmitOrder),
    //   com opções de pagamento e cálculo de troco, além da opção secundária de salvar comanda se desejar.
    if (el.cartPaymentMethodGroup) {
      el.cartPaymentMethodGroup.style.display = isAtendente ? 'none' : 'block';
    }
    if (el.cartCashCalcWrap) {
      el.cartCashCalcWrap.style.display = (!isAtendente && state.selectedPaymentMethod === 'Dinheiro') ? 'block' : 'none';
    }
    if (el.btnSubmitOrder) {
      el.btnSubmitOrder.style.display = isAtendente ? 'none' : 'flex';
    }
    if (el.btnSavePendingOrder) {
      el.btnSavePendingOrder.style.display = 'flex';
      if (isAtendente) {
        el.btnSavePendingOrder.classList.add('btn-atendente-main');
        if (el.btnSavePendingText) el.btnSavePendingText.textContent = '📝 Enviar Pedido (Aguardando Caixa)';
      } else {
        el.btnSavePendingOrder.classList.remove('btn-atendente-main');
        if (el.btnSavePendingText) el.btnSavePendingText.textContent = '📝 Salvar Pedido Pendente (Comanda / Mesa)';
      }
    }

    // Aplica visibilidade condicional de acordo com os menus autorizados
    const canPdv = hasPermission('PDV');
    const canPedidos = hasPermission('PEDIDOS');
    const canCategorias = hasPermission('CATEGORIAS');
    const canProdutos = hasPermission('PRODUTOS');
    const canUsuarios = hasPermission('USUARIOS');

    // Itens do Menu Lateral (Sidebar)
    if (el.sideNavPdv) el.sideNavPdv.style.display = canPdv ? 'flex' : 'none';
    if (el.sideNavOrders) el.sideNavOrders.style.display = canPedidos ? 'flex' : 'none';
    if (el.sideNavCategories) el.sideNavCategories.style.display = canCategorias ? 'flex' : 'none';
    if (el.sideNavProducts) el.sideNavProducts.style.display = canProdutos ? 'flex' : 'none';
    if (el.sideNavUsers) el.sideNavUsers.style.display = canUsuarios ? 'flex' : 'none';

    // Perfil do operador na Sidebar
    if (el.sideUserName) el.sideUserName.textContent = state.currentUser.nome || 'Operador';
    if (el.sideUserRole) el.sideUserRole.textContent = state.currentUser.grupoNome || 'ACESSO';

    // Abas principais (compatibilidade)
    if (el.tabBtnPdv) el.tabBtnPdv.style.display = canPdv ? 'inline-flex' : 'none';
    if (el.tabBtnOrders) el.tabBtnOrders.style.display = canPedidos ? 'inline-flex' : 'none';

    // Botões de gestão no cabeçalho
    if (el.btnOpenCategoryModal) el.btnOpenCategoryModal.style.display = canCategorias ? 'inline-flex' : 'none';
    if (el.btnOpenProductsModal) el.btnOpenProductsModal.style.display = canProdutos ? 'inline-flex' : 'none';
    if (el.btnOpenUsersModal) el.btnOpenUsersModal.style.display = canUsuarios ? 'inline-flex' : 'none';

    // Atalhos no celular
    if (el.btnMobileCatDropdown) el.btnMobileCatDropdown.style.display = canCategorias ? 'inline-flex' : 'none';
    if (el.btnQuickCatMenu) el.btnQuickCatMenu.style.display = canCategorias ? 'inline-flex' : 'none';

    // Se o usuário não tem acesso ao PDV mas tem a Pedidos, redireciona para pedidos
    if (!canPdv && canPedidos && state.activeTab === 'pdv') {
      switchTab('orders');
    } else if (canPdv && !canPedidos && state.activeTab === 'orders') {
      switchTab('pdv');
    }
  }

  function checkAuthSession() {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        const user = JSON.parse(stored);
        if (user && user.id && user.login) {
          state.currentUser = user;
          applyUserPermissions();
          if (el.loginScreen) el.loginScreen.style.display = 'none';
          return;
        }
      }
    } catch (e) {
      console.warn('Erro ao restaurar sessão de login:', e);
    }

    // Não autenticado: exibe tela de login
    state.currentUser = null;
    if (el.loginScreen) el.loginScreen.style.display = 'flex';
    if (el.loginUsername) setTimeout(() => el.loginUsername.focus(), 150);
  }

  async function handleLogin(e) {
    e.preventDefault();
    const login = el.loginUsername.value.trim();
    const senha = el.loginPassword.value;

    if (!login || !senha) {
      showLoginError('Informe usuário e senha para acessar.');
      return;
    }

    if (el.btnLoginSubmit) {
      el.btnLoginSubmit.disabled = true;
      el.btnLoginSubmit.innerHTML = '<span>Verificando credenciais...</span>';
    }
    hideLoginError();

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, senha }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Falha ao autenticar.');
      }

      state.currentUser = data;
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data));
      applyUserPermissions();

      if (el.loginScreen) {
        el.loginScreen.style.opacity = '0';
        el.loginScreen.style.transition = 'opacity 0.25s ease';
        setTimeout(() => {
          el.loginScreen.style.display = 'none';
          el.loginScreen.style.opacity = '1';
        }, 250);
      }

      el.loginForm.reset();
      showToast(`Bem-vindo(a), ${data.nome}!`, 'success');
    } catch (err) {
      console.error('Erro no login:', err);
      showLoginError(err.message || 'Erro ao realizar login.');
    } finally {
      if (el.btnLoginSubmit) {
        el.btnLoginSubmit.disabled = false;
        el.btnLoginSubmit.innerHTML = '<span class="btn-login-text">Entrar no Sistema</span><span class="btn-login-arrow">❯</span>';
      }
    }
  }

  function handleLogout() {
    openLogoutModal();
  }

  function openLogoutModal() {
    if (el.modalConfirmLogout) {
      el.modalConfirmLogout.style.display = 'flex';
      if (el.btnConfirmLogout) {
        el.btnConfirmLogout.focus();
      }
    }
  }

  function closeLogoutModal() {
    if (el.modalConfirmLogout) {
      el.modalConfirmLogout.style.display = 'none';
    }
  }

  function executeLogout() {
    closeLogoutModal();

    fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    localStorage.removeItem(AUTH_STORAGE_KEY);
    state.currentUser = null;

    if (el.userProfileBadge) el.userProfileBadge.style.display = 'none';
    if (el.loginScreen) {
      el.loginScreen.style.display = 'flex';
      el.loginScreen.style.opacity = '1';
      if (el.loginUsername) {
        el.loginUsername.value = '';
        el.loginPassword.value = '';
        el.loginUsername.focus();
      }
    }
    hideLoginError();
    showToast('Sessão finalizada com sucesso.', 'info');
  }

  function showLoginError(msg) {
    if (el.loginErrorBox && el.loginErrorText) {
      el.loginErrorText.textContent = msg;
      el.loginErrorBox.style.display = 'flex';
    }
  }

  function hideLoginError() {
    if (el.loginErrorBox) el.loginErrorBox.style.display = 'none';
  }

  function togglePasswordVisibility() {
    if (!el.loginPassword) return;
    const isPwd = el.loginPassword.type === 'password';
    el.loginPassword.type = isPwd ? 'text' : 'password';
    if (el.btnTogglePwd) el.btnTogglePwd.textContent = isPwd ? '🙈' : '👁️';
  }

  // ==========================================================================
  // GESTÃO DE USUÁRIOS, GRUPOS E PERMISSÕES DE MENUS (MODAL #modalUsers)
  // ==========================================================================
  function switchUsersTab(tab) {
    if (tab === 'accounts') {
      el.tabUsersAccounts.classList.add('active');
      el.tabUsersGroups.classList.remove('active');
      el.panelUsersAccounts.style.display = 'block';
      el.panelUsersGroups.style.display = 'none';
    } else {
      el.tabUsersGroups.classList.add('active');
      el.tabUsersAccounts.classList.remove('active');
      el.panelUsersGroups.style.display = 'block';
      el.panelUsersAccounts.style.display = 'none';
    }
  }

  async function openUsersModal() {
    if (!hasPermission('USUARIOS')) {
      showToast('Seu perfil não possui permissão para gerenciar usuários.', 'error');
      return;
    }
    if (el.modalUsers) el.modalUsers.style.display = 'flex';
    switchUsersTab('accounts');

    await Promise.all([
      loadSystemMenus(),
      loadGroupsList(),
      loadUsersList(),
    ]);
  }

  function closeUsersModal() {
    if (el.modalUsers) el.modalUsers.style.display = 'none';
    cancelUserEdit();
    cancelGroupEdit();
  }

  async function loadSystemMenus() {
    try {
      const res = await fetch('/api/menus');
      if (res.ok) {
        state.systemMenus = await res.json();
        renderGroupMenuCheckboxes();
      }
    } catch (e) {
      console.error('Erro ao carregar menus:', e);
    }
  }

  async function loadGroupsList() {
    try {
      const res = await fetch('/api/grupos-usuarios');
      if (res.ok) {
        state.groupsList = await res.json();
        populateUserGroupSelect();
        renderGroupsCards();
      }
    } catch (e) {
      console.error('Erro ao carregar grupos:', e);
    }
  }

  async function loadUsersList() {
    try {
      const res = await fetch('/api/usuarios');
      if (res.ok) {
        state.usersList = await res.json();
        renderUsersTable();
      }
    } catch (e) {
      console.error('Erro ao carregar usuários:', e);
    }
  }

  function populateUserGroupSelect() {
    if (!el.userGroupSelect) return;
    const currentVal = el.userGroupSelect.value;
    el.userGroupSelect.innerHTML = '<option value="">Selecione um grupo...</option>' +
      state.groupsList.map(g => `<option value="${g.id}">${escapeHtml(g.nome)}</option>`).join('');
    if (currentVal) el.userGroupSelect.value = currentVal;
  }

  function renderUsersTable() {
    if (!el.usersTableBody) return;
    const filter = (el.filterUsersInput?.value || '').toLowerCase().trim();

    const filtered = state.usersList.filter(u =>
      u.nome.toLowerCase().includes(filter) ||
      u.login.toLowerCase().includes(filter) ||
      (u.grupo && u.grupo.nome.toLowerCase().includes(filter))
    );

    if (el.usersCountBadge) el.usersCountBadge.textContent = filtered.length;

    if (filtered.length === 0) {
      el.usersTableBody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">
            Nenhum usuário encontrado.
          </td>
        </tr>
      `;
      return;
    }

    el.usersTableBody.innerHTML = filtered.map(u => {
      const isMe = state.currentUser && state.currentUser.id === u.id;
      const statusPill = u.ativo
        ? '<span class="user-status-pill active">● Ativo</span>'
        : '<span class="user-status-pill inactive">● Inativo</span>';

      return `
        <tr>
          <td>
            <strong>${escapeHtml(u.nome)}</strong>
            ${isMe ? ' <span style="font-size:0.7rem; color:var(--amber); font-weight:700;">(Você)</span>' : ''}
          </td>
          <td><code>${escapeHtml(u.login)}</code></td>
          <td>
            <span class="user-group-badge">🛡️ ${escapeHtml(u.grupo ? u.grupo.nome : 'Sem Grupo')}</span>
          </td>
          <td>${statusPill}</td>
          <td class="col-actions">
            <div style="display:flex; gap:0.4rem; justify-content:flex-end;">
              <button type="button" class="btn-sm btn-ghost btn-edit-user" data-user-id="${u.id}" title="Editar Usuário">
                ✏️ Editar
              </button>
              ${!isMe ? `
              <button type="button" class="btn-sm btn-danger btn-delete-user" data-user-id="${u.id}" title="Excluir Usuário">
                🗑️
              </button>` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');

    // Bindings de edição e exclusão
    el.usersTableBody.querySelectorAll('.btn-edit-user').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.userId);
        const user = state.usersList.find(u => u.id === id);
        if (user) startEditUser(user);
      });
    });

    el.usersTableBody.querySelectorAll('.btn-delete-user').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.userId);
        const user = state.usersList.find(u => u.id === id);
        if (user) deleteUser(user);
      });
    });
  }

  function startEditUser(user) {
    state.editingUserId = user.id;
    if (el.userFormId) el.userFormId.value = user.id;
    if (el.userNameInput) el.userNameInput.value = user.nome;
    if (el.userLoginInput) el.userLoginInput.value = user.login;
    if (el.userGroupSelect) el.userGroupSelect.value = user.grupo ? user.grupo.id : '';
    if (el.userActiveCheck) el.userActiveCheck.checked = Boolean(user.ativo);

    if (el.userPasswordLabel) el.userPasswordLabel.textContent = 'Nova Senha (deixe em branco para manter)';
    if (el.userPasswordInput) {
      el.userPasswordInput.value = '';
      el.userPasswordInput.required = false;
      el.userPasswordInput.placeholder = 'Digite para alterar';
    }

    if (el.userFormTitle) el.userFormTitle.textContent = `✏️ Editando: ${user.nome}`;
    if (el.btnCancelUserEdit) el.btnCancelUserEdit.style.display = 'inline-block';
    if (el.btnSaveUser) el.btnSaveUser.textContent = '✓ Salvar Alterações';

    el.userForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function cancelUserEdit() {
    state.editingUserId = null;
    if (el.userForm) el.userForm.reset();
    if (el.userFormId) el.userFormId.value = '';
    if (el.userPasswordLabel) el.userPasswordLabel.textContent = 'Senha *';
    if (el.userPasswordInput) {
      el.userPasswordInput.required = true;
      el.userPasswordInput.placeholder = 'Senha de acesso';
    }
    if (el.userFormTitle) el.userFormTitle.textContent = '➕ Cadastrar Novo Usuário';
    if (el.btnCancelUserEdit) el.btnCancelUserEdit.style.display = 'none';
    if (el.btnSaveUser) el.btnSaveUser.textContent = '✓ Salvar Usuário';
  }

  async function handleUserFormSubmit(e) {
    e.preventDefault();
    const nome = el.userNameInput.value.trim();
    const login = el.userLoginInput.value.trim().toLowerCase();
    const senha = el.userPasswordInput.value.trim();
    const grupoId = Number(el.userGroupSelect.value);
    const ativo = el.userActiveCheck.checked;

    if (!nome || !login || !grupoId) {
      showToast('Preencha os campos obrigatórios.', 'error');
      return;
    }

    if (!state.editingUserId && !senha) {
      showToast('A senha inicial é obrigatória.', 'error');
      return;
    }

    const payload = { nome, login, grupoId, ativo };
    if (senha) payload.senha = senha;

    try {
      const url = state.editingUserId ? `/api/usuarios/${state.editingUserId}` : '/api/usuarios';
      const method = state.editingUserId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erro ao salvar usuário.');

      showToast(state.editingUserId ? 'Usuário atualizado com sucesso!' : 'Usuário cadastrado com sucesso!', 'success');
      cancelUserEdit();
      await loadUsersList();

      // Se editou o próprio usuário logado, atualiza o badge
      if (state.currentUser && state.currentUser.id === data.id) {
        state.currentUser.nome = data.nome;
        state.currentUser.login = data.login;
        if (data.grupo) {
          state.currentUser.grupoId = data.grupo.id;
          state.currentUser.grupoNome = data.grupo.nome;
        }
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(state.currentUser));
        applyUserPermissions();
      }
    } catch (err) {
      console.error('Erro ao salvar usuário:', err);
      showToast(err.message || 'Falha ao salvar usuário.', 'error');
    }
  }

  async function deleteUser(user) {
    if (!confirm(`Deseja realmente excluir o usuário "${user.nome}" (${user.login})?`)) return;

    try {
      const res = await fetch(`/api/usuarios/${user.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erro ao excluir usuário.');

      showToast(`Usuário "${user.nome}" excluído.`, 'success');
      await loadUsersList();
    } catch (err) {
      console.error('Erro ao excluir usuário:', err);
      showToast(err.message || 'Falha ao excluir usuário.', 'error');
    }
  }

  // --- ABA DE GRUPOS E PERMISSÕES DE MENUS ---
  function renderGroupMenuCheckboxes() {
    if (!el.groupMenuCheckboxes) return;

    el.groupMenuCheckboxes.innerHTML = state.systemMenus.map(m => {
      const isChecked = state.selectedMenuIdsForGroup.has(m.id);
      return `
        <label class="menu-checkbox-card ${isChecked ? 'checked' : ''}" data-menu-id="${m.id}">
          <input type="checkbox" value="${m.id}" ${isChecked ? 'checked' : ''} style="display:none;">
          <span class="menu-checkbox-icon">${escapeHtml(m.icone || '📁')}</span>
          <span class="menu-checkbox-name">${escapeHtml(m.nome)}</span>
        </label>
      `;
    }).join('');

    el.groupMenuCheckboxes.querySelectorAll('.menu-checkbox-card').forEach(card => {
      card.addEventListener('click', (e) => {
        e.preventDefault();
        const menuId = Number(card.dataset.menuId);
        if (state.selectedMenuIdsForGroup.has(menuId)) {
          state.selectedMenuIdsForGroup.delete(menuId);
          card.classList.remove('checked');
        } else {
          state.selectedMenuIdsForGroup.add(menuId);
          card.classList.add('checked');
        }
      });
    });
  }

  function renderGroupsCards() {
    if (!el.groupsCardsContainer) return;
    if (el.groupsCountBadge) el.groupsCountBadge.textContent = state.groupsList.length;

    if (state.groupsList.length === 0) {
      el.groupsCardsContainer.innerHTML = '<p style="color:var(--text-muted);">Nenhum grupo cadastrado.</p>';
      return;
    }

    el.groupsCardsContainer.innerHTML = state.groupsList.map(g => {
      const menusList = g.menus && g.menus.length > 0
        ? g.menus.map(m => `<span class="group-menu-pill">${m.icone || ''} ${escapeHtml(m.nome)}</span>`).join('')
        : '<span style="color:var(--text-muted); font-size:0.75rem;">Nenhum menu vinculado</span>';

      return `
        <div class="group-display-card">
          <div class="group-card-top">
            <div>
              <div class="group-card-name">🛡️ ${escapeHtml(g.nome)}</div>
              ${g.descricao ? `<div class="group-card-desc">${escapeHtml(g.descricao)}</div>` : ''}
            </div>
            <div style="display:flex; gap:0.4rem;">
              <button type="button" class="btn-sm btn-ghost btn-edit-group" data-group-id="${g.id}" title="Editar Grupo">
                ✏️
              </button>
              ${g.nome !== 'ADMINISTRADOR' ? `
              <button type="button" class="btn-sm btn-danger btn-delete-group" data-group-id="${g.id}" title="Excluir Grupo">
                🗑️
              </button>` : ''}
            </div>
          </div>
          <div class="group-card-menus-label">Menus e Telas Liberadas (${(g.menus || []).length}):</div>
          <div class="group-card-menus-list">
            ${menusList}
          </div>
        </div>
      `;
    }).join('');

    el.groupsCardsContainer.querySelectorAll('.btn-edit-group').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.groupId);
        const grupo = state.groupsList.find(g => g.id === id);
        if (grupo) startEditGroup(grupo);
      });
    });

    el.groupsCardsContainer.querySelectorAll('.btn-delete-group').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.groupId);
        const grupo = state.groupsList.find(g => g.id === id);
        if (grupo) deleteGroup(grupo);
      });
    });
  }

  function startEditGroup(g) {
    state.editingGroupId = g.id;
    if (el.groupFormId) el.groupFormId.value = g.id;
    if (el.groupNameInput) el.groupNameInput.value = g.nome;
    if (el.groupDescInput) el.groupDescInput.value = g.descricao || '';
    if (el.groupActiveCheck) el.groupActiveCheck.checked = Boolean(g.ativo);

    state.selectedMenuIdsForGroup.clear();
    if (g.menus && g.menus.length > 0) {
      g.menus.forEach(m => state.selectedMenuIdsForGroup.add(m.id));
    }
    renderGroupMenuCheckboxes();

    if (el.groupFormTitle) el.groupFormTitle.textContent = `✏️ Editando Grupo: ${g.nome}`;
    if (el.btnCancelGroupEdit) el.btnCancelGroupEdit.style.display = 'inline-block';
    if (el.btnSaveGroup) el.btnSaveGroup.textContent = '✓ Salvar Alterações';

    el.groupForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function cancelGroupEdit() {
    state.editingGroupId = null;
    if (el.groupForm) el.groupForm.reset();
    if (el.groupFormId) el.groupFormId.value = '';
    state.selectedMenuIdsForGroup.clear();
    renderGroupMenuCheckboxes();
    if (el.groupFormTitle) el.groupFormTitle.textContent = '➕ Cadastrar Novo Grupo';
    if (el.btnCancelGroupEdit) el.btnCancelGroupEdit.style.display = 'none';
    if (el.btnSaveGroup) el.btnSaveGroup.textContent = '✓ Salvar Grupo';
  }

  async function handleGroupFormSubmit(e) {
    e.preventDefault();
    const nome = el.groupNameInput.value.trim();
    const descricao = el.groupDescInput.value.trim();
    const ativo = el.groupActiveCheck.checked;
    const menuIds = Array.from(state.selectedMenuIdsForGroup);

    if (!nome) {
      showToast('O nome do grupo é obrigatório.', 'error');
      return;
    }

    const payload = { nome, descricao, ativo, menuIds };

    try {
      const url = state.editingGroupId ? `/api/grupos-usuarios/${state.editingGroupId}` : '/api/grupos-usuarios';
      const method = state.editingGroupId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erro ao salvar grupo.');

      showToast(state.editingGroupId ? 'Grupo atualizado com sucesso!' : 'Grupo cadastrado com sucesso!', 'success');
      cancelGroupEdit();
      await loadGroupsList();
    } catch (err) {
      console.error('Erro ao salvar grupo:', err);
      showToast(err.message || 'Falha ao salvar grupo.', 'error');
    }
  }

  async function deleteGroup(g) {
    if (!confirm(`Deseja realmente excluir o grupo "${g.nome}"?`)) return;

    try {
      const res = await fetch(`/api/grupos-usuarios/${g.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erro ao excluir grupo.');

      showToast(`Grupo "${g.nome}" excluído.`, 'success');
      await loadGroupsList();
    } catch (err) {
      console.error('Erro ao excluir grupo:', err);
      showToast(err.message || 'Falha ao excluir grupo.', 'error');
    }
  }

  // --- EVENT LISTENERS ---
  function bindEvents() {
    // Sidebar Retrátil & Mobile Drawer
    if (el.btnSidebarCollapse) el.btnSidebarCollapse.addEventListener('click', toggleSidebar);
    if (el.btnToggleSidebar) el.btnToggleSidebar.addEventListener('click', toggleSidebar);
    if (el.sidebarBackdrop) el.sidebarBackdrop.addEventListener('click', closeMobileSidebar);

    if (el.sideNavPdv) el.sideNavPdv.addEventListener('click', () => switchTab('pdv'));
    if (el.sideNavOrders) el.sideNavOrders.addEventListener('click', () => switchTab('orders'));
    if (el.sideNavCategories) el.sideNavCategories.addEventListener('click', () => {
      closeMobileSidebar();
      openCategoryModal();
    });
    if (el.sideNavProducts) el.sideNavProducts.addEventListener('click', () => {
      closeMobileSidebar();
      openProductsModal();
    });
    if (el.sideNavUsers) el.sideNavUsers.addEventListener('click', () => {
      closeMobileSidebar();
      openUsersModal();
    });
    if (el.sideBtnLogout) el.sideBtnLogout.addEventListener('click', handleLogout);

    // Abas de navegação (compatibilidade)
    if (el.tabBtnPdv) el.tabBtnPdv.addEventListener('click', () => switchTab('pdv'));
    if (el.tabBtnOrders) el.tabBtnOrders.addEventListener('click', () => switchTab('orders'));

    // Barra móvel da comanda
    if (el.orderSidebar) {
      if (el.btnMcbOpen) {
        el.btnMcbOpen.addEventListener('click', (e) => {
          e.stopPropagation();
          el.orderSidebar.scrollIntoView({ behavior: 'smooth' });
        });
      }
      if (el.mobileCartBar) {
        el.mobileCartBar.style.cursor = 'pointer';
        el.mobileCartBar.addEventListener('click', () => {
          el.orderSidebar.scrollIntoView({ behavior: 'smooth' });
        });
      }
    }

    // Filtros de pedidos (Busca, Data e Forma de Pagamento)
    if (el.ordersSearchInput) {
      el.ordersSearchInput.addEventListener('input', (e) => {
        state.ordersSearchQuery = e.target.value;
        renderOrdersTable();
      });
    }

    if (el.ordersDatePreset) {
      el.ordersDatePreset.value = state.ordersDatePreset;
      el.ordersDatePreset.addEventListener('change', (e) => {
        state.ordersDatePreset = e.target.value;
        if (state.ordersDatePreset === 'CUSTOM') {
          if (el.ordersCustomDateWrap) el.ordersCustomDateWrap.style.display = 'flex';
          const today = toDateInputValue(new Date());
          if (el.ordersDateStart && !el.ordersDateStart.value) el.ordersDateStart.value = today;
          if (el.ordersDateEnd && !el.ordersDateEnd.value) el.ordersDateEnd.value = today;
        } else {
          if (el.ordersCustomDateWrap) el.ordersCustomDateWrap.style.display = 'none';
        }
        loadOrders();
      });
    }

    if (el.ordersDateStart) {
      el.ordersDateStart.addEventListener('change', () => {
        if (state.ordersDatePreset === 'CUSTOM') {
          loadOrders();
        }
      });
    }

    if (el.ordersDateEnd) {
      el.ordersDateEnd.addEventListener('change', () => {
        if (state.ordersDatePreset === 'CUSTOM') {
          loadOrders();
        }
      });
    }

    if (el.ordersPaymentFilter) {
      el.ordersPaymentFilter.addEventListener('change', (e) => {
        state.ordersPaymentFilter = e.target.value;
        renderOrdersTable();
      });
    }

    if (el.ordersStatusFilter) {
      el.ordersStatusFilter.addEventListener('change', (e) => {
        state.ordersStatusFilter = e.target.value;
        renderOrdersTable();
      });
    }

    if (el.btnRefreshOrders) {
      el.btnRefreshOrders.addEventListener('click', () => {
        loadOrders();
        showToast('Lista de pedidos atualizada!', 'info');
      });
    }

    if (el.btnGenerateTestData) {
      el.btnGenerateTestData.addEventListener('click', async () => {
        const confirmou = confirm('Deseja gerar dados históricos de vendas para testes?\n\nSerão criadas 30 vendas distribuídas em Hoje, Ontem, Últimos 7 dias, Mês Atual e Anterior com pratos do cardápio e múltiplas formas de pagamento.');
        if (!confirmou) return;

        const originalText = el.btnGenerateTestData.innerHTML;
        el.btnGenerateTestData.disabled = true;
        el.btnGenerateTestData.innerHTML = '<span class="icon spin">⏳</span> Gerando vendas...';

        try {
          const resp = await fetch('/api/vendas/gerar-dados-teste', { method: 'POST' });
          const resData = await resp.json();
          if (resp.ok && resData.sucesso) {
            showToast(`✅ ${resData.mensagem || 'Dados de teste gerados com sucesso!'}`, 'success');
            await loadOrders();
          } else {
            showToast(`❌ Erro ao gerar dados: ${resData.message || 'Falha no servidor'}`, 'error');
          }
        } catch (err) {
          console.error('Erro ao gerar dados de teste:', err);
          showToast('❌ Erro de conexão com o servidor.', 'error');
        } finally {
          el.btnGenerateTestData.disabled = false;
          el.btnGenerateTestData.innerHTML = originalText;
        }
      });
    }

    // Ordenação de colunas da tabela de pedidos
    if (el.thSortId) {
      el.thSortId.addEventListener('click', () => handleSortOrders('id'));
    }

    if (el.thSortDataHora) {
      el.thSortDataHora.addEventListener('click', () => handleSortOrders('dataHora'));
    }

    if (el.thSortTotal) {
      el.thSortTotal.addEventListener('click', () => handleSortOrders('total'));
    }

    // Busca de Produtos
    el.searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      el.clearSearchBtn.style.display = state.searchQuery ? 'block' : 'none';
      renderProducts();
    });

    el.clearSearchBtn.addEventListener('click', () => {
      el.searchInput.value = '';
      state.searchQuery = '';
      el.clearSearchBtn.style.display = 'none';
      renderProducts();
      el.searchInput.focus();
    });

    // Categoria 'Todas'
    const pillAll = el.categoriesBar.querySelector('[data-category-id="all"]');
    if (pillAll) {
      pillAll.addEventListener('click', () => {
        handleCategorySelect('all', pillAll);
      });
    }

    // Menu Suspenso de Categorias no Celular (Botão na comanda e no topo)
    if (el.btnQuickCatMenu) {
      el.btnQuickCatMenu.addEventListener('click', openCategorySheet);
    }
    if (el.btnMobileCatDropdown) {
      el.btnMobileCatDropdown.addEventListener('click', openCategorySheet);
    }
    if (el.btnCloseCategorySheet) {
      el.btnCloseCategorySheet.addEventListener('click', closeCategorySheet);
    }
    if (el.mobileCategorySheetBackdrop) {
      el.mobileCategorySheetBackdrop.addEventListener('click', (e) => {
        if (e.target === el.mobileCategorySheetBackdrop) {
          closeCategorySheet();
        }
      });
    }

    // Controle de rolagem do celular (mobileTopStickyBar desativada em favor do header fixo)
    // A barra de categorias original .categories-sticky-wrapper já fica suspensa abaixo do cabeçalho

    // Ações do Carrinho
    el.btnClearCart.addEventListener('click', () => {
      if (state.cart.length > 0) {
        askClearCart();
      }
    });

    el.btnSubmitOrder.addEventListener('click', submitOrder);
    if (el.btnSavePendingOrder) {
      el.btnSavePendingOrder.addEventListener('click', savePendingOrder);
    }

    // Modal de Cupom
    el.btnCloseReceiptModal.addEventListener('click', () => {
      el.receiptModal.style.display = 'none';
    });

    el.btnNewSale.addEventListener('click', () => {
      el.receiptModal.style.display = 'none';
      switchTab('pdv');
      el.searchInput.focus();
    });

    el.btnPrintReceipt.addEventListener('click', () => {
      printThermalReceipt('both');
    });

    if (el.btnPrintClientOnly) {
      el.btnPrintClientOnly.addEventListener('click', () => {
        printThermalReceipt('client');
      });
    }

    if (el.btnPrintKitchenOnly) {
      el.btnPrintKitchenOnly.addEventListener('click', () => {
        printThermalReceipt('kitchen');
      });
    }

    // Controle de Impressão Automática (persistido no localStorage)
    if (el.toggleAutoPrint) {
      const savedAutoPrint = localStorage.getItem('donpepperoni_autoprint');
      el.toggleAutoPrint.checked = savedAutoPrint !== null ? savedAutoPrint === 'true' : true;
      el.toggleAutoPrint.addEventListener('change', (e) => {
        localStorage.setItem('donpepperoni_autoprint', e.target.checked);
        showToast(
          e.target.checked
            ? '⚡ Impressão automática ativada!'
            : 'Impressão automática desativada (use o botão manual).',
          'info'
        );
      });
    }

    // Modal de Gestão de Produtos
    if (el.btnOpenProductsModal) {
      el.btnOpenProductsModal.addEventListener('click', openProductsModal);
    }
    if (el.btnCloseProductsModal) {
      el.btnCloseProductsModal.addEventListener('click', closeProductsModal);
    }
    if (el.btnCloseProductsModalFooter) {
      el.btnCloseProductsModalFooter.addEventListener('click', closeProductsModal);
    }
    if (el.btnCancelEditProd) {
      el.btnCancelEditProd.addEventListener('click', cancelEditProduct);
    }
    if (el.btnNewProdMode) {
      el.btnNewProdMode.addEventListener('click', cancelEditProduct);
    }
    if (el.btnDeleteProd) {
      el.btnDeleteProd.addEventListener('click', () => {
        if (!state.editingProductId) return;
        const prod = state.products.find((p) => p.id === state.editingProductId);
        if (prod) deleteProduct(prod);
      });
    }
    if (el.formProduct) {
      el.formProduct.addEventListener('submit', handleProductFormSubmit);
    }
    if (el.btnResetProdAcomp) {
      el.btnResetProdAcomp.addEventListener('click', resetAcompToCategory);
    }
    if (el.btnQuickAddAcompProd) {
      el.btnQuickAddAcompProd.addEventListener('click', handleQuickAddAcompProd);
    }
    if (el.inputQuickNewAcompProd) {
      el.inputQuickNewAcompProd.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleQuickAddAcompProd();
        }
      });
    }
    if (el.prodCategoria) {
      el.prodCategoria.addEventListener('change', () => {
        renderProdAcompChips();
      });
    }
    if (el.inputSearchProdModal) {
      el.inputSearchProdModal.addEventListener('input', (e) => {
        state.productModalSearchQuery = e.target.value;
        renderProductManagementList();
      });
    }
    if (el.selectCatFilterProdModal) {
      el.selectCatFilterProdModal.addEventListener('change', (e) => {
        state.productModalSelectedCatId = e.target.value;
        renderProductManagementList();
      });
    }

    // Campo de Desconto da Comanda
    if (el.inputDiscount) {
      el.inputDiscount.addEventListener('input', () => {
        renderCart();
      });
    }

    // Campo de Dinheiro Recebido no Balcão (Cálculo de Troco)
    if (el.inputCartCashReceived) {
      el.inputCartCashReceived.addEventListener('input', () => {
        updateCartCashChange();
      });
    }

    // Modal Gestão de Categorias
    if (el.btnOpenCategoryModal) {
      el.btnOpenCategoryModal.addEventListener('click', openCategoryModal);
    }
    if (el.btnCloseCatModal) {
      el.btnCloseCatModal.addEventListener('click', closeCategoryModal);
    }
    if (el.btnCloseCatModalFooter) {
      el.btnCloseCatModalFooter.addEventListener('click', closeCategoryModal);
    }
    if (el.btnCancelEditCat) {
      el.btnCancelEditCat.addEventListener('click', cancelEditCategory);
    }
    if (el.formCategory) {
      el.formCategory.addEventListener('submit', handleCategoryFormSubmit);
    }
    if (el.btnQuickAddAcomp) {
      el.btnQuickAddAcomp.addEventListener('click', handleQuickAddAcomp);
    }
    if (el.inputQuickNewAcomp) {
      el.inputQuickNewAcomp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleQuickAddAcomp();
        }
      });
    }

    // Modal de Edição de Venda
    if (el.btnCloseEditOrderModal) {
      el.btnCloseEditOrderModal.addEventListener('click', closeEditOrderModal);
    }
    if (el.btnCancelEditOrder) {
      el.btnCancelEditOrder.addEventListener('click', closeEditOrderModal);
    }
    if (el.btnSaveEditOrder) {
      el.btnSaveEditOrder.addEventListener('click', submitEditOrder);
    }
    if (el.btnAddItemToEditOrder) {
      el.btnAddItemToEditOrder.addEventListener('click', handleAddProductToEditOrder);
    }
    if (el.editOrderDiscount) {
      el.editOrderDiscount.addEventListener('input', calculateEditOrderTotals);
    }
    if (el.editPaymentOptions) {
      el.editPaymentOptions.querySelectorAll('.btn-edit-pay').forEach((btn) => {
        btn.addEventListener('click', () => {
          updateEditPaymentSelection(btn.dataset.method);
        });
      });
    }
    if (el.editOrderCpfCnpj) {
      el.editOrderCpfCnpj.addEventListener('input', (e) => {
        let v = e.target.value.replace(/\D/g, '');
        if (v.length <= 11) {
          v = v.replace(/(\d{3})(\d)/, '$1.$2');
          v = v.replace(/(\d{3})(\d)/, '$1.$2');
          v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
        } else {
          v = v.replace(/^(\d{2})(\d)/, '$1.$2');
          v = v.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3');
          v = v.replace(/\.(\d{3})(\d)/, '.$1/$2');
          v = v.replace(/(\d{4})(\d)/, '$1-$2');
        }
        e.target.value = v;
      });
    }

    // Modal de Confirmação de Remoção de Item
    if (el.btnCancelRemoveItem) {
      el.btnCancelRemoveItem.addEventListener('click', closeConfirmRemoveModal);
    }
    if (el.btnConfirmRemoveItem) {
      el.btnConfirmRemoveItem.addEventListener('click', executePendingRemoval);
    }

    // Modal de Confirmação de Logout
    if (el.btnCancelLogout) {
      el.btnCancelLogout.addEventListener('click', closeLogoutModal);
    }
    if (el.btnConfirmLogout) {
      el.btnConfirmLogout.addEventListener('click', executeLogout);
    }

    // Modal de Recebimento pelo Caixa
    if (el.receivePaymentButtons) {
      el.receivePaymentButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          el.receivePaymentButtons.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          state.receiveSelectedPaymentMethod = btn.dataset.method;

          if (state.receiveSelectedPaymentMethod === 'Dinheiro') {
            if (el.receiveCashWrap) el.receiveCashWrap.style.display = 'block';
            if (el.inputCashReceived) el.inputCashReceived.focus();
          } else {
            if (el.receiveCashWrap) el.receiveCashWrap.style.display = 'none';
          }
          updateReceiveModalTotals();
        });
      });
    }

    if (el.inputCashReceived) {
      el.inputCashReceived.addEventListener('input', updateReceiveModalTotals);
    }

    if (el.receiveInputDiscount) {
      el.receiveInputDiscount.addEventListener('input', updateReceiveModalTotals);
    }

    if (el.btnCloseReceiveModal) {
      el.btnCloseReceiveModal.addEventListener('click', closeReceivePaymentModal);
    }
    if (el.btnCancelReceiveModal) {
      el.btnCancelReceiveModal.addEventListener('click', closeReceivePaymentModal);
    }
    if (el.btnConfirmPaymentSubmit) {
      el.btnConfirmPaymentSubmit.addEventListener('click', confirmReceivePayment);
    }

    // Modal de Confirmação de Cancelamento de Pedido
    if (el.btnDismissCancelOrder) {
      el.btnDismissCancelOrder.addEventListener('click', closeCancelOrderModal);
    }
    if (el.btnExecuteCancelOrder) {
      el.btnExecuteCancelOrder.addEventListener('click', executeCancelOrder);
    }

    // Fechar modais ao clicar no overlay
    window.addEventListener('click', (e) => {
      if (e.target === el.receiptModal) el.receiptModal.style.display = 'none';
      if (e.target === el.newProductModal) el.newProductModal.style.display = 'none';
      if (e.target === el.modalCategories) closeCategoryModal();
      if (e.target === el.modalEditOrder) closeEditOrderModal();
      if (e.target === el.modalConfirmRemove) closeConfirmRemoveModal();
      if (e.target === el.modalConfirmLogout) closeLogoutModal();
      if (e.target === el.modalReceivePayment) closeReceivePaymentModal();
      if (e.target === el.modalConfirmCancelOrder) closeCancelOrderModal();
    });

    // Expandir / Reduzir Comanda no Computador
    if (el.btnToggleExpandCart) {
      el.btnToggleExpandCart.addEventListener('click', toggleExpandCart);
    }

    // Autenticação & Login
    if (el.loginForm) el.loginForm.addEventListener('submit', handleLogin);
    if (el.btnTogglePwd) el.btnTogglePwd.addEventListener('click', togglePasswordVisibility);
    if (el.btnLogout) el.btnLogout.addEventListener('click', handleLogout);

    // Gestão de Usuários e Permissões
    if (el.btnOpenUsersModal) el.btnOpenUsersModal.addEventListener('click', openUsersModal);
    if (el.btnCloseUsersModal) el.btnCloseUsersModal.addEventListener('click', closeUsersModal);
    if (el.tabUsersAccounts) el.tabUsersAccounts.addEventListener('click', () => switchUsersTab('accounts'));
    if (el.tabUsersGroups) el.tabUsersGroups.addEventListener('click', () => switchUsersTab('groups'));
    if (el.userForm) el.userForm.addEventListener('submit', handleUserFormSubmit);
    if (el.btnCancelUserEdit) el.btnCancelUserEdit.addEventListener('click', cancelUserEdit);
    if (el.filterUsersInput) el.filterUsersInput.addEventListener('input', renderUsersTable);
    if (el.groupForm) el.groupForm.addEventListener('submit', handleGroupFormSubmit);
    if (el.btnCancelGroupEdit) el.btnCancelGroupEdit.addEventListener('click', cancelGroupEdit);

    // Tecla ESC fecha modais abertos
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (el.modalConfirmLogout && el.modalConfirmLogout.style.display === 'flex') {
          closeLogoutModal();
        } else if (el.modalReceivePayment && el.modalReceivePayment.style.display === 'flex') {
          closeReceivePaymentModal();
        } else if (el.modalConfirmCancelOrder && el.modalConfirmCancelOrder.style.display === 'flex') {
          closeCancelOrderModal();
        } else if (el.modalConfirmRemove && el.modalConfirmRemove.style.display === 'flex') {
          closeConfirmRemoveModal();
        } else if (el.modalEditOrder && el.modalEditOrder.style.display === 'flex') {
          closeEditOrderModal();
        } else if (el.modalCategories && el.modalCategories.style.display === 'flex') {
          closeCategoryModal();
        } else if (el.modalProducts && el.modalProducts.style.display === 'flex') {
          closeProductsModal();
        } else if (el.modalUsers && el.modalUsers.style.display === 'flex') {
          closeUsersModal();
        } else if (el.receiptModal && el.receiptModal.style.display === 'flex') {
          el.receiptModal.style.display = 'none';
        }
      }
    });
  }

  // --- EXPANDIR / REDUZIR COMANDA (COMPUTADOR) ---
  function toggleExpandCart() {
    if (!el.pdvView) return;

    const isExpanded = el.pdvView.classList.toggle('expanded-cart');

    if (el.btnToggleExpandCart) {
      if (isExpanded) {
        el.btnToggleExpandCart.classList.add('is-expanded');
        if (el.expandCartIcon) el.expandCartIcon.textContent = '🗗';
        if (el.expandCartText) el.expandCartText.textContent = 'Reduzir';
        el.btnToggleExpandCart.title = 'Reduzir Comanda para o tamanho padrão';
      } else {
        el.btnToggleExpandCart.classList.remove('is-expanded');
        if (el.expandCartIcon) el.expandCartIcon.textContent = '⛶';
        if (el.expandCartText) el.expandCartText.textContent = 'Expandir';
        el.btnToggleExpandCart.title = 'Expandir Comanda para Visualizar Melhor (Computador)';
      }
    }

    try {
      localStorage.setItem('donpepperoni_cart_expanded', isExpanded ? 'true' : 'false');
    } catch (e) {
      // ignore
    }
  }

  function initExpandCartState() {
    try {
      const saved = localStorage.getItem('donpepperoni_cart_expanded');
      if (saved === 'true' && window.innerWidth > 860) {
        if (el.pdvView) el.pdvView.classList.add('expanded-cart');
        if (el.btnToggleExpandCart) {
          el.btnToggleExpandCart.classList.add('is-expanded');
          if (el.expandCartIcon) el.expandCartIcon.textContent = '🗗';
          if (el.expandCartText) el.expandCartText.textContent = 'Reduzir';
        }
      }
    } catch (e) {
      // ignore
    }
  }

  // --- ORDENAÇÃO DE PEDIDOS ---
  function handleSortOrders(column) {
    if (state.ordersSortColumn === column) {
      state.ordersSortDirection = state.ordersSortDirection === 'desc' ? 'asc' : 'desc';
    } else {
      state.ordersSortColumn = column;
      state.ordersSortDirection = 'desc'; // Por padrão decrescente conforme solicitado pelo usuário
    }
    updateSortIcons();
    renderOrdersTable();
  }

  function updateSortIcons() {
    if (el.thSortId && el.sortIconId) {
      if (state.ordersSortColumn === 'id') {
        el.thSortId.classList.add('th-sort-active');
        el.sortIconId.textContent = state.ordersSortDirection === 'desc' ? '▼' : '▲';
        el.thSortId.setAttribute('title', `Ordenado por Senha / ID (${state.ordersSortDirection === 'desc' ? 'Decrescente' : 'Crescente'}). Clique para alternar.`);
      } else {
        el.thSortId.classList.remove('th-sort-active');
        el.sortIconId.textContent = '⇅';
        el.thSortId.setAttribute('title', 'Clique para ordenar por Senha / ID');
      }
    }

    if (el.thSortDataHora && el.sortIconDataHora) {
      if (state.ordersSortColumn === 'dataHora') {
        el.thSortDataHora.classList.add('th-sort-active');
        el.sortIconDataHora.textContent = state.ordersSortDirection === 'desc' ? '▼' : '▲';
        el.thSortDataHora.setAttribute('title', `Ordenado por Data e Hora (${state.ordersSortDirection === 'desc' ? 'Decrescente' : 'Crescente'}). Clique para alternar.`);
      } else {
        el.thSortDataHora.classList.remove('th-sort-active');
        el.sortIconDataHora.textContent = '⇅';
        el.thSortDataHora.setAttribute('title', 'Clique para ordenar por Data e Hora');
      }
    }

    if (el.thSortTotal && el.sortIconTotal) {
      if (state.ordersSortColumn === 'total') {
        el.thSortTotal.classList.add('th-sort-active');
        el.sortIconTotal.textContent = state.ordersSortDirection === 'desc' ? '▼' : '▲';
        el.thSortTotal.setAttribute('title', `Ordenado por Valor Total (${state.ordersSortDirection === 'desc' ? 'Decrescente' : 'Crescente'}). Clique para alternar.`);
      } else {
        el.thSortTotal.classList.remove('th-sort-active');
        el.sortIconTotal.textContent = '⇅';
        el.thSortTotal.setAttribute('title', 'Clique para ordenar por Valor Total');
      }
    }
  }

  // --- INICIALIZAÇÃO ---
  function init() {
    initClock();
    initPaymentSelection();
    initCpfCnpjMask();
    initExpandCartState();
    initSidebarState();
    updateSortIcons();
    bindEvents();
    checkAuthSession();
    loadInitialData();
    loadOrders();

    // Auto-refresh a cada 15 segundos se estiver na aba de pedidos
    setInterval(() => {
      if (state.activeTab === 'orders') {
        loadOrders();
      }
    }, 15000);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
