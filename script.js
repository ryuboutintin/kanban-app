const SUPABASE_TABLE = "kanban_cards";
const STATUS_ORDER = ["to-do", "in-progress", "done"];
const STATUS_LABELS = {
  "to-do": "To-do",
  "in-progress": "In Progress",
  done: "Done",
};
const OAUTH_PROVIDERS = ["google", "github"];
const OAUTH_PENDING_STORAGE_KEY = "kanban-pending-oauth-provider";

const config = window.KANBAN_CONFIG ?? {};
const supabaseUrl = config.supabaseUrl ?? "";
const supabaseAnonKey = config.supabaseAnonKey ?? "";
const supabaseClient =
  window.supabase?.createClient && supabaseUrl && supabaseAnonKey
    ? window.supabase.createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      })
    : null;

const syncStatus = document.getElementById("sync-status");
const authShell = document.getElementById("auth-shell");
const authStatus = document.getElementById("auth-status");
const loginPanel = document.getElementById("login-panel");
const signupPanel = document.getElementById("signup-panel");
const showLoginButton = document.getElementById("show-login-button");
const showSignupButton = document.getElementById("show-signup-button");
const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");
const sessionBar = document.getElementById("session-bar");
const sessionEmail = document.getElementById("session-email");
const logoutButton = document.getElementById("logout-button");
const boardShell = document.getElementById("board-shell");
const countElements = document.querySelectorAll("[data-count-for]");
const addCardForms = document.querySelectorAll("[data-add-card-form]");
const cardLists = document.querySelectorAll("[data-card-list]");

let authMode = "login";
let authRequestInFlight = false;
let currentUser = null;
let currentUserId = null;
let cards = [];
let activeCardId = null;

function setSyncStatus(message, tone = "info") {
  syncStatus.textContent = message;
  syncStatus.dataset.tone = tone;
}

function setAuthStatus(message, tone = "info") {
  authStatus.textContent = message;
  authStatus.dataset.tone = tone;
}

function setAuthMode(mode) {
  authMode = mode === "signup" ? "signup" : "login";
  const isLogin = authMode === "login";

  loginPanel.hidden = !isLogin;
  signupPanel.hidden = isLogin;
  showLoginButton.classList.toggle("is-active", isLogin);
  showSignupButton.classList.toggle("is-active", !isLogin);
  showLoginButton.setAttribute("aria-selected", String(isLogin));
  showSignupButton.setAttribute("aria-selected", String(!isLogin));
}

function setAuthControlsDisabled(disabled) {
  authRequestInFlight = disabled;
  document
    .querySelectorAll(".auth-form input, .auth-form button, .social-button")
    .forEach((element) => {
      element.disabled = disabled;
    });
}

function setSessionUI(isLoggedIn) {
  authShell.hidden = isLoggedIn;
  sessionBar.hidden = !isLoggedIn;
  boardShell.hidden = !isLoggedIn;

  if (!isLoggedIn) {
    sessionEmail.textContent = "";
  }
}

function getRedirectUrl() {
  return window.location.origin + window.location.pathname;
}

function isFileProtocol() {
  return window.location.protocol === "file:";
}

function getProviderLabel(provider) {
  if (provider === "google") {
    return "Google";
  }

  if (provider === "github") {
    return "GitHub";
  }

  return "소셜";
}

function setPendingOAuthProvider(provider) {
  if (OAUTH_PROVIDERS.includes(provider)) {
    sessionStorage.setItem(OAUTH_PENDING_STORAGE_KEY, provider);
  }
}

function getPendingOAuthProvider() {
  const provider = sessionStorage.getItem(OAUTH_PENDING_STORAGE_KEY);
  return OAUTH_PROVIDERS.includes(provider) ? provider : null;
}

function clearPendingOAuthProvider() {
  sessionStorage.removeItem(OAUTH_PENDING_STORAGE_KEY);
}

function getAuthErrorMessage(error, action) {
  const rawMessage = error?.message ?? "";
  const normalizedMessage = rawMessage.toLowerCase();

  if (normalizedMessage.includes("email rate limit exceeded")) {
    return "Supabase 메일 발송 한도에 걸렸습니다. 잠시 후 다시 시도하세요.";
  }

  if (normalizedMessage.includes("user already registered")) {
    return "이미 가입된 이메일입니다. 로그인으로 진행하세요.";
  }

  if (normalizedMessage.includes("invalid login credentials")) {
    return "이메일 또는 비밀번호가 올바르지 않습니다.";
  }

  if (normalizedMessage.includes("email not confirmed")) {
    return "이메일 인증이 아직 완료되지 않았습니다. 메일함에서 인증을 먼저 완료하세요.";
  }

  if (action === "signup") {
    return "회원가입을 처리하지 못했습니다.";
  }

  if (action === "login") {
    return "로그인을 처리하지 못했습니다.";
  }

  return rawMessage || "인증 요청을 처리하지 못했습니다.";
}

function getOAuthErrorMessage(error, provider) {
  const rawMessage = error?.message ?? "";
  const normalizedMessage = rawMessage.toLowerCase();
  const providerLabel = getProviderLabel(provider);

  if (normalizedMessage.includes("unsupported provider")) {
    return `${providerLabel} 로그인이 Supabase 프로젝트에서 활성화되지 않았습니다.`;
  }

  if (normalizedMessage.includes("redirect")) {
    return `${providerLabel} Redirect URL 설정을 확인하세요.`;
  }

  return `${providerLabel} 로그인을 시작하지 못했습니다.`;
}

function readOAuthRedirectState() {
  const query = new URLSearchParams(window.location.search);
  const hash = window.location.hash.startsWith("#")
    ? new URLSearchParams(window.location.hash.slice(1))
    : new URLSearchParams();

  return {
    error:
      query.get("error_description") ||
      query.get("error") ||
      query.get("error_code") ||
      hash.get("error_description") ||
      hash.get("error") ||
      hash.get("error_code"),
  };
}

function clearOAuthRedirectParams() {
  const url = new URL(window.location.href);
  const removableKeys = ["code", "error", "error_code", "error_description"];
  let changed = false;

  removableKeys.forEach((key) => {
    if (url.searchParams.has(key)) {
      url.searchParams.delete(key);
      changed = true;
    }
  });

  if (changed) {
    window.history.replaceState({}, document.title, url.toString());
  }
}

function normalizeCards(cardItems) {
  const normalized = [];

  STATUS_ORDER.forEach((status) => {
    const items = cardItems
      .filter((card) => card.status === status)
      .sort((a, b) => a.display_order - b.display_order)
      .map((card, index) => ({
        ...card,
        status,
        display_order: index,
      }));

    normalized.push(...items);
  });

  return normalized;
}

function getCardsByStatus(status) {
  return cards
    .filter((card) => card.status === status)
    .sort((a, b) => a.display_order - b.display_order);
}

function createSupabasePayload(card) {
  return {
    id: card.id,
    user_id: currentUserId,
    title: card.title,
    description: card.description,
    status: card.status,
    display_order: card.display_order,
  };
}

function createCardElement(card) {
  const cardElement = document.createElement("div");
  cardElement.className = "task-card";
  cardElement.draggable = true;
  cardElement.dataset.cardId = card.id;

  const tag = document.createElement("span");
  tag.className = "card-tag";
  tag.textContent = STATUS_LABELS[card.status];

  const title = document.createElement("h3");
  title.textContent = card.title;

  const description = document.createElement("p");
  description.textContent = card.description || "설명 없음";

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete-card-button";
  deleteButton.textContent = "삭제";
  deleteButton.setAttribute("aria-label", `${card.title} 카드 삭제`);

  cardElement.append(tag, title, description, deleteButton);
  cardElement.addEventListener("dragstart", handleDragStart);
  cardElement.addEventListener("dragend", handleDragEnd);

  return cardElement;
}

function updateCounts() {
  countElements.forEach((countElement) => {
    const status = countElement.dataset.countFor;
    countElement.textContent = getCardsByStatus(status).length;
  });
}

function updateEmptyStates() {
  cardLists.forEach((cardList) => {
    const status = cardList.dataset.column;
    cardList.classList.toggle("is-empty", getCardsByStatus(status).length === 0);
  });
}

function clearDropTargets() {
  cardLists.forEach((cardList) => {
    cardList.classList.remove("is-drop-target");
  });
}

function renderBoard() {
  cardLists.forEach((cardList) => {
    const status = cardList.dataset.column;
    cardList.innerHTML = "";
    getCardsByStatus(status).forEach((card) => {
      cardList.appendChild(createCardElement(card));
    });
  });

  updateCounts();
  updateEmptyStates();
}

function clearBoardState() {
  cards = [];
  activeCardId = null;
  renderBoard();
}

function requireAuthenticated() {
  if (!currentUserId) {
    setSyncStatus("로그인이 필요합니다.", "warning");
    setAuthStatus("로그인 후 칸반 보드를 사용할 수 있습니다.", "warning");
    return false;
  }

  return true;
}

async function fetchCards() {
  const { data, error } = await supabaseClient
    .from(SUPABASE_TABLE)
    .select("id, title, description, status, display_order")
    .eq("user_id", currentUserId);

  if (error) {
    throw error;
  }

  const fetchedCards = (data ?? []).map((card) => ({
    id: card.id,
    title: card.title,
    description: card.description ?? "",
    status: STATUS_ORDER.includes(card.status) ? card.status : "to-do",
    display_order: Number(card.display_order) || 0,
  }));

  cards = normalizeCards(fetchedCards);
}

async function syncAllCards() {
  if (!cards.length) {
    return;
  }

  const { error } = await supabaseClient
    .from(SUPABASE_TABLE)
    .upsert(cards.map(createSupabasePayload), { onConflict: "id" });

  if (error) {
    throw error;
  }
}

async function loadBoard() {
  if (!requireAuthenticated()) {
    return;
  }

  setSyncStatus("칸반 보드를 불러오는 중입니다.", "info");

  try {
    await fetchCards();
    renderBoard();
    setSyncStatus("칸반 보드가 준비되었습니다.", "success");
  } catch (error) {
    clearBoardState();
    setSyncStatus(
      "칸반 데이터를 불러오지 못했습니다. Supabase 테이블과 RLS 정책을 확인하세요.",
      "danger"
    );
  }
}

function handleDragStart(event) {
  activeCardId = event.currentTarget.dataset.cardId;
  event.currentTarget.classList.add("is-dragging");
  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("text/plain", activeCardId);
}

function handleDragEnd(event) {
  event.currentTarget.classList.remove("is-dragging");
  activeCardId = null;
  clearDropTargets();
}

function handleDragOver(event) {
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
  event.currentTarget.classList.add("is-drop-target");
}

function handleDragLeave(event) {
  event.currentTarget.classList.remove("is-drop-target");
}

async function handleDrop(event) {
  event.preventDefault();

  const targetList = event.currentTarget;
  const targetStatus = targetList.dataset.column;
  targetList.classList.remove("is-drop-target");

  if (!activeCardId || !requireAuthenticated()) {
    return;
  }

  const draggedCard = cards.find((card) => card.id === activeCardId);

  if (!draggedCard) {
    return;
  }

  cards = normalizeCards(
    cards.map((card) =>
      card.id === activeCardId ? { ...card, status: targetStatus } : card
    )
  );
  renderBoard();
  setSyncStatus("카드 순서를 저장하는 중입니다.", "info");

  try {
    await syncAllCards();
    setSyncStatus("카드 이동이 저장되었습니다.", "success");
  } catch (error) {
    setSyncStatus("카드 이동을 저장하지 못했습니다.", "danger");
    await loadBoard();
  }
}

async function handleAddCard(event) {
  event.preventDefault();

  if (!requireAuthenticated()) {
    return;
  }

  const form = event.currentTarget;
  const status = form.dataset.column;
  const title = form.elements.title.value.trim();
  const description = form.elements.description.value.trim();

  if (!title) {
    form.elements.title.focus();
    return;
  }

  const nextOrder = getCardsByStatus(status).length;

  setSyncStatus("새 카드를 저장하는 중입니다.", "info");

  try {
    const { data, error } = await supabaseClient
      .from(SUPABASE_TABLE)
      .insert({
        user_id: currentUserId,
        title,
        description,
        status,
        display_order: nextOrder,
      })
      .select("id, title, description, status, display_order")
      .single();

    if (error) {
      throw error;
    }

    cards = normalizeCards([
      ...cards,
      {
        id: data.id,
        title: data.title,
        description: data.description ?? "",
        status: data.status,
        display_order: Number(data.display_order) || 0,
      },
    ]);

    form.reset();
    renderBoard();
    setSyncStatus("새 카드가 저장되었습니다.", "success");
  } catch (error) {
    setSyncStatus("카드를 추가하지 못했습니다.", "danger");
  }
}

async function handleDeleteCard(event) {
  const deleteButton = event.target.closest(".delete-card-button");

  if (!deleteButton || !requireAuthenticated()) {
    return;
  }

  const cardElement = deleteButton.closest(".task-card");
  const cardId = cardElement?.dataset.cardId;

  if (!cardId) {
    return;
  }

  const cardToDelete = cards.find((card) => card.id === cardId);

  if (!cardToDelete) {
    return;
  }

  setSyncStatus("카드를 삭제하는 중입니다.", "info");

  try {
    const { error } = await supabaseClient
      .from(SUPABASE_TABLE)
      .delete()
      .eq("id", cardId)
      .eq("user_id", currentUserId);

    if (error) {
      throw error;
    }

    cards = normalizeCards(cards.filter((card) => card.id !== cardId));

    if (cards.length) {
      await syncAllCards();
    }

    renderBoard();
    setSyncStatus("카드가 삭제되었습니다.", "success");
  } catch (error) {
    setSyncStatus("카드를 삭제하지 못했습니다.", "danger");
    await loadBoard();
  }
}

async function handleLoginSubmit(event) {
  event.preventDefault();

  if (!supabaseClient || authRequestInFlight) {
    return;
  }

  const email = loginForm.elements.email.value.trim();
  const password = loginForm.elements.password.value;

  setAuthControlsDisabled(true);
  setAuthStatus("이메일 로그인을 처리하는 중입니다.", "info");

  try {
    const { error } = await supabaseClient.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw error;
    }

    loginForm.reset();
    setAuthStatus("로그인되었습니다.", "success");
  } catch (error) {
    setAuthStatus(getAuthErrorMessage(error, "login"), "danger");
  } finally {
    setAuthControlsDisabled(false);
  }
}

async function handleSignupSubmit(event) {
  event.preventDefault();

  if (!supabaseClient || authRequestInFlight) {
    return;
  }

  const email = signupForm.elements.email.value.trim();
  const password = signupForm.elements.password.value;
  const passwordConfirm = signupForm.elements.passwordConfirm.value;

  if (password !== passwordConfirm) {
    setAuthStatus("비밀번호와 비밀번호 확인이 일치하지 않습니다.", "warning");
    signupForm.elements.passwordConfirm.focus();
    return;
  }

  setAuthControlsDisabled(true);
  setAuthStatus("회원가입을 처리하는 중입니다.", "info");

  try {
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: getRedirectUrl(),
      },
    });

    if (error) {
      throw error;
    }

    if (data.session) {
      await supabaseClient.auth.signOut({ scope: "local" });
    }

    signupForm.reset();
    setAuthMode("login");
    setAuthStatus(
      "회원가입이 완료되었습니다. 이메일 인증 후 로그인하세요.",
      "success"
    );
  } catch (error) {
    setAuthStatus(getAuthErrorMessage(error, "signup"), "danger");
  } finally {
    setAuthControlsDisabled(false);
  }
}

async function handleSocialAuth(provider) {
  if (!supabaseClient || authRequestInFlight) {
    return;
  }

  setAuthControlsDisabled(true);
  setAuthStatus(`${getProviderLabel(provider)} 인증으로 이동합니다.`, "info");

  try {
    setPendingOAuthProvider(provider);

    const { error } = await supabaseClient.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: getRedirectUrl(),
      },
    });

    if (error) {
      throw error;
    }
  } catch (error) {
    clearPendingOAuthProvider();
    setAuthStatus(getOAuthErrorMessage(error, provider), "danger");
    setAuthControlsDisabled(false);
  }
}

async function handleLogout() {
  if (!supabaseClient) {
    return;
  }

  setSyncStatus("로그아웃하는 중입니다.", "info");

  try {
    await supabaseClient.auth.signOut({ scope: "local" });
  } catch (error) {
    setSyncStatus("로그아웃하지 못했습니다.", "danger");
  }
}

function wireEvents() {
  showLoginButton.addEventListener("click", () => {
    setAuthMode("login");
  });

  showSignupButton.addEventListener("click", () => {
    setAuthMode("signup");
  });

  loginForm.addEventListener("submit", handleLoginSubmit);
  signupForm.addEventListener("submit", handleSignupSubmit);

  document
    .getElementById("google-login-button")
    .addEventListener("click", () => void handleSocialAuth("google"));
  document
    .getElementById("github-login-button")
    .addEventListener("click", () => void handleSocialAuth("github"));
  document
    .getElementById("google-signup-button")
    .addEventListener("click", () => void handleSocialAuth("google"));
  document
    .getElementById("github-signup-button")
    .addEventListener("click", () => void handleSocialAuth("github"));

  logoutButton.addEventListener("click", () => void handleLogout());

  addCardForms.forEach((form) => {
    form.addEventListener("submit", (event) => void handleAddCard(event));
  });

  cardLists.forEach((cardList) => {
    cardList.addEventListener("dragover", handleDragOver);
    cardList.addEventListener("dragleave", handleDragLeave);
    cardList.addEventListener("drop", (event) => void handleDrop(event));
    cardList.addEventListener("click", (event) => void handleDeleteCard(event));
  });
}

async function initializeApp() {
  wireEvents();
  setAuthMode("login");
  setSessionUI(false);
  clearBoardState();

  if (isFileProtocol()) {
    setSyncStatus("file:// 환경에서는 OAuth와 세션 복구가 안정적으로 동작하지 않습니다.", "warning");
  }

  if (!supabaseClient) {
    setAuthControlsDisabled(true);
    setSyncStatus("Supabase 설정이 비어 있습니다. supabase-config.js를 먼저 채우세요.", "danger");
    setAuthStatus("Supabase URL과 anon key를 설정해야 인증을 사용할 수 있습니다.", "danger");
    return;
  }

  const redirectState = readOAuthRedirectState();

  if (redirectState.error) {
    setAuthStatus(`인증 중 오류가 발생했습니다: ${redirectState.error}`, "danger");
    clearPendingOAuthProvider();
    clearOAuthRedirectParams();
  }

  supabaseClient.auth.onAuthStateChange((event, session) => {
    currentUser = session?.user ?? null;
    currentUserId = currentUser?.id ?? null;

    if (currentUser) {
      sessionEmail.textContent = currentUser.email ?? "이메일 없음";
      setSessionUI(true);
      clearOAuthRedirectParams();

      const pendingProvider = getPendingOAuthProvider();

      if (pendingProvider) {
        setAuthStatus(`${getProviderLabel(pendingProvider)} 로그인에 성공했습니다.`, "success");
        clearPendingOAuthProvider();
      }

      setTimeout(() => {
        void loadBoard();
      }, 0);
    } else {
      clearPendingOAuthProvider();
      setSessionUI(false);
      clearBoardState();
      setSyncStatus("로그인 후 칸반 보드를 사용할 수 있습니다.", "info");

      if (event === "SIGNED_OUT") {
        setAuthStatus("로그아웃되었습니다.", "info");
      }
    }
  });

  try {
    const {
      data: { session },
    } = await supabaseClient.auth.getSession();

    currentUser = session?.user ?? null;
    currentUserId = currentUser?.id ?? null;

    if (currentUser) {
      sessionEmail.textContent = currentUser.email ?? "이메일 없음";
      setSessionUI(true);
      await loadBoard();
    } else {
      setSessionUI(false);
      setAuthStatus("로그인 또는 회원가입 후 칸반 보드를 사용할 수 있습니다.", "info");
      setSyncStatus("인증 대기 중입니다.", "info");
    }
  } catch (error) {
    setSyncStatus("세션을 확인하지 못했습니다.", "danger");
    setAuthStatus("인증 상태를 복구하지 못했습니다. 다시 로그인하세요.", "danger");
  } finally {
    setAuthControlsDisabled(false);
  }
}

void initializeApp();
