/* =====================================================================
   EggCellent — script.js
   Classic (non-module) script. Keeps the original data contract:
     • localStorage key 'eggcellent_stock' (override via config.STORAGE_KEY)
     • stockData = { totalStock, soldCount, revenue, sales: [...] }
     • sale = { qty, amount, time, customer, payment }
     • pricing ৳12/egg + ৳5 delivery, min 4, initial/reset stock 60
     • order opens https://wa.me/<number>?text=... (customer presses send)
   No bundler: window.EGGCELLENT_CONFIG (config.js) supplies settings.
   ===================================================================== */
'use strict';

/* ---------------- Config ---------------- */
const CONFIG = window.EGGCELLENT_CONFIG || {};
const SHOP_NAME = CONFIG.SHOP_NAME || 'EggCellent';
const CURRENCY = CONFIG.CURRENCY || '৳';

// Settings are read once at load; edit config.js for real values.
const PRICE_PER_EGG = Number.isFinite(+CONFIG.PRICE_PER_EGG) ? +CONFIG.PRICE_PER_EGG : 12;
const DELIVERY_CHARGE = Number.isFinite(+CONFIG.DELIVERY_CHARGE) ? +CONFIG.DELIVERY_CHARGE : 5;
const MIN_ORDER = Number.isFinite(+CONFIG.MIN_ORDER) ? +CONFIG.MIN_ORDER : 4;
const INITIAL_STOCK = Number.isFinite(+CONFIG.INITIAL_STOCK) ? +CONFIG.INITIAL_STOCK : 60;
const STORAGE_KEY = CONFIG.STORAGE_KEY || 'eggcellent_stock';
const WHATSAPP_NUMBER = String(CONFIG.WHATSAPP_NUMBER || '8801XXXXXXXXX').replace(/[^\d]/g, '');
const PAYMENT_NUMBER = CONFIG.PAYMENT_NUMBER || '8801XXXXXXXXX';
const COUNTDOWN_SECONDS = 3;

/* ========== STOCK MANAGEMENT SYSTEM ========== */
let stockData = {
    totalStock: INITIAL_STOCK, // Total eggs added to stock
    soldCount: 0,              // Total eggs sold
    revenue: 0,                // Total revenue
    sales: []                  // Sales history
};

let pendingWhatsAppURL = '';
let countdownInterval = null;
let countdownTimeout = null;

// Load from localStorage if exists (defensive: bad/legacy JSON shouldn't break the page)
function loadStockData() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const parsed = JSON.parse(saved);
            stockData = {
                totalStock: Number.isFinite(+parsed.totalStock) ? +parsed.totalStock : INITIAL_STOCK,
                soldCount: Number.isFinite(+parsed.soldCount) ? +parsed.soldCount : 0,
                revenue: Number.isFinite(+parsed.revenue) ? +parsed.revenue : 0,
                sales: Array.isArray(parsed.sales) ? parsed.sales : []
            };
        }
    } catch (err) {
        console.warn('Could not read saved stock; using defaults.', err);
    }
}

// Save to localStorage
function saveStockData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stockData));
    } catch (err) {
        console.warn('Could not persist stock.', err);
    }
}

// Get available stock
function getAvailableStock() {
    return Math.max(0, stockData.totalStock - stockData.soldCount);
}

function escapeHtml(value) {
    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}

function money(n) { return CURRENCY + (Math.round((n + Number.EPSILON) * 100) / 100); }

/* ========== THREE.JS 3D EGG DISPLAY ========== */
let scene, camera, renderer, eggs = [], controls;
let eggGeometry, brownMaterial, whiteMaterial, trayGeometry, trayMaterial;
let threeContainer = null;

function sceneBackground() {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    return dark ? 0x241a10 : 0xfffaf5;
}

function applySceneTheme() {
    if (scene) scene.background = new THREE.Color(sceneBackground());
}

function initThreeJS() {
    const container = document.getElementById('eggContainer');
    if (!container || typeof THREE === 'undefined') return;
    threeContainer = container;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(sceneBackground());

    camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(0, 8, 11);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2.1;
    controls.minDistance = 5;
    controls.maxDistance = 20;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xfff5e6, 0.85);
    directionalLight.position.set(10, 15, 8);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 1024;
    directionalLight.shadow.mapSize.height = 1024;
    scene.add(directionalLight);

    const fillLight = new THREE.DirectionalLight(0xffeedd, 0.4);
    fillLight.position.set(-8, 5, -5);
    scene.add(fillLight);

    const points = [];
    for (let i = 0; i <= 30; i++) {
        const t = (i / 30) * Math.PI;
        const x = Math.sin(t) * (1 + 0.16 * Math.cos(t));
        const y = -Math.cos(t) * 1.38;
        points.push(new THREE.Vector2(x, y));
    }
    eggGeometry = new THREE.LatheGeometry(points, 32);
    eggGeometry.scale(0.3, 0.3, 0.3);

    brownMaterial = new THREE.MeshStandardMaterial({ color: 0xD2B48C, roughness: 0.6, metalness: 0.1 });
    whiteMaterial = new THREE.MeshStandardMaterial({ color: 0xFAFAFA, roughness: 0.5, metalness: 0.05 });
    trayGeometry = new THREE.CylinderGeometry(0.2, 0.15, 0.1, 16);
    trayMaterial = new THREE.MeshStandardMaterial({ color: 0x2d2d2d, roughness: 0.8 });

    renderEggs();

    window.addEventListener('resize', onThreeResize);

    function animate() {
        requestAnimationFrame(animate);
        if (controls) controls.update();
        if (renderer && scene && camera) renderer.render(scene, camera);
    }
    animate();
}

function onThreeResize() {
    if (!threeContainer || !camera || !renderer) return;
    camera.aspect = threeContainer.clientWidth / threeContainer.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(threeContainer.clientWidth, threeContainer.clientHeight);
}

function createEgg(x, y, z, index) {
    const group = new THREE.Group();
    const material = (index % 2 === 0) ? brownMaterial : whiteMaterial;
    const eggMesh = new THREE.Mesh(eggGeometry, material);
    eggMesh.castShadow = true;
    eggMesh.receiveShadow = true;
    eggMesh.position.y = 0.2;
    eggMesh.rotation.z = (Math.random() - 0.5) * 0.12;
    eggMesh.rotation.x = (Math.random() - 0.5) * 0.12;
    eggMesh.rotation.y = Math.random() * Math.PI;

    const speckleGeometry = new THREE.SphereGeometry(0.004, 4, 4);
    const speckleMaterial = new THREE.MeshStandardMaterial({ color: 0xa18262, roughness: 0.8 });

    if (index % 2 === 0) {
        for (let i = 0; i < 5; i++) {
            const speckle = new THREE.Mesh(speckleGeometry, speckleMaterial);
            const phi = Math.random() * Math.PI;
            const theta = Math.random() * Math.PI * 2;
            const r = 0.3;
            speckle.position.set(
                r * Math.sin(phi) * Math.cos(theta),
                r * Math.cos(phi) * 1.38 * 0.3,
                r * Math.sin(phi) * Math.sin(theta)
            );
            eggMesh.add(speckle);
        }
    }
    group.add(eggMesh);

    const cupMesh = new THREE.Mesh(trayGeometry, trayMaterial);
    cupMesh.position.y = -0.15;
    cupMesh.receiveShadow = true;
    group.add(cupMesh);

    group.position.set(x, y, z);
    return group;
}

function clearScene() {
    if (!scene) return;
    for (const obj of eggs) scene.remove(obj);
    eggs = [];
}

function arrangeEggs(count) {
    if (!scene) return;
    clearScene();
    if (count === 0) return;

    const cols = 6;
    const rows = 5;
    const spacing = 0.84;

    const localOffsetX = -((cols - 1) * spacing) / 2;
    const localOffsetZ = -((rows - 1) * spacing) / 2;

    let eggIndex = 0;
    const trayPositions = [{ x: -2.8, z: 0 }, { x: 2.8, z: 0 }];
    const trayMat = new THREE.MeshStandardMaterial({ color: 0xe6ccb2, roughness: 0.9, metalness: 0.02 });

    for (let t = 0; t < 2; t++) {
        if (eggIndex >= count && t > 0) break;

        const trayWidth = cols * spacing + 0.22;
        const trayDepth = rows * spacing + 0.22;

        const baseGeo = new THREE.BoxGeometry(trayWidth, 0.05, trayDepth);
        const trayBase = new THREE.Mesh(baseGeo, trayMat);
        trayBase.position.set(trayPositions[t].x, -0.32, trayPositions[t].z);
        trayBase.receiveShadow = true;
        scene.add(trayBase);
        eggs.push(trayBase);

        const pocketGeo = new THREE.CylinderGeometry(0.41, 0.22, 0.25, 4, 1, false);
        const pillarGeo = new THREE.CylinderGeometry(0.12, 0.22, 0.38, 4);

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const x = trayPositions[t].x + localOffsetX + (c * spacing);
                const z = trayPositions[t].z + localOffsetZ + (r * spacing);

                const pocket = new THREE.Mesh(pocketGeo, trayMat);
                pocket.position.set(x, -0.21, z);
                pocket.rotation.y = Math.PI / 4;
                pocket.receiveShadow = true;
                scene.add(pocket);
                eggs.push(pocket);

                if (c < cols - 1 && r < rows - 1) {
                    const pillar = new THREE.Mesh(pillarGeo, trayMat);
                    pillar.position.set(x + spacing / 2, -0.14, z + spacing / 2);
                    pillar.rotation.y = Math.PI / 4;
                    pillar.castShadow = true;
                    pillar.receiveShadow = true;
                    scene.add(pillar);
                    eggs.push(pillar);
                }

                if (eggIndex < count && ((t === 0 && eggIndex < 30) || (t === 1 && eggIndex >= 30))) {
                    const egg = createEgg(x, -0.05, z, eggIndex);
                    scene.add(egg);
                    eggs.push(egg);
                    eggIndex++;
                }
            }
        }
    }

    if (controls) controls.target.set(0, 0, 0);
}

function renderEggs() {
    const available = getAvailableStock();
    arrangeEggs(available);

    setText('displayStockCount', available);
    setText('maxOrderHint', available);
    setText('orderAvailability', available);
    setText('heroStock', available);

    const orderInput = document.getElementById('orderQuantity');
    if (orderInput) {
        orderInput.max = String(available);
        if (parseInt(orderInput.value, 10) > available) {
            orderInput.value = String(available > 0 ? available : 0);
        }
    }

    updateOrderDisplay();
}

/* ========== ORDER MANAGEMENT ========== */
function updateOrderQuantity(amount) {
    const orderInput = document.getElementById('orderQuantity');
    if (!orderInput) return;

    const currentQty = parseInt(orderInput.value, 10) || 0;
    let newQty = currentQty + amount;
    const available = getAvailableStock();

    if (newQty < 0) newQty = 0;            // keep original lower bound (0); MIN_ORDER enforced on submit
    if (newQty > available) newQty = available;

    orderInput.value = newQty;
    updateOrderDisplay();
}

function currentQty() {
    const qtyInput = document.getElementById('orderQuantity');
    return qtyInput ? (parseInt(qtyInput.value, 10) || 0) : 0;
}

function updateOrderDisplay() {
    const qty = currentQty();
    // NOTE: matches original UI behaviour — delivery shown once qty > 0;
    // final order total in placeOrder() requires qty >= MIN_ORDER and always adds DELIVERY_CHARGE.
    const total = qty * PRICE_PER_EGG + (qty > 0 ? DELIVERY_CHARGE : 0);

    setText('orderQtyDisplay', qty + ' pcs');
    setText('orderTotalDisplay', money(total));
    setText('orderBtnPrice', money(total));
    setText('paymentAmount', money(total));
    setText('orderAvailability', getAvailableStock());

    const orderBtn = document.querySelector('.order-btn') || document.getElementById('orderBtn');
    const outOfStockMsg = document.getElementById('outOfStockMsg');
    const orderNotice = document.getElementById('orderNotice');
    const available = getAvailableStock();
    const invalid = available === 0 || qty < MIN_ORDER || qty > available;

    if (orderNotice) {
        orderNotice.textContent = `You must order at least ${MIN_ORDER} eggs and cannot exceed available stock.`;
        orderNotice.hidden = !(available > 0 && invalid);
    }
    if (orderBtn) orderBtn.disabled = invalid;
    if (outOfStockMsg) outOfStockMsg.style.display = available === 0 ? 'block' : 'none';

    highlightQuickBtn(qty);
}

function setOrderQuantity(count) {
    const available = getAvailableStock();
    const finalCount = Math.min(count, available);
    const orderInput = document.getElementById('orderQuantity');
    if (orderInput) orderInput.value = finalCount > 0 ? finalCount : 0;
    updateOrderDisplay();
    highlightQuickBtn(finalCount);
}

function highlightQuickBtn(count) {
    document.querySelectorAll('.quick-btn').forEach(btn => {
        const qty = parseInt(btn.getAttribute('data-qty') || btn.textContent, 10);
        btn.classList.toggle('active', qty === count);
    });
}

/* ------- Validation ------- */
function setFieldError(id, message) {
    const errEl = document.getElementById('err-' + id);
    const group = document.getElementById('group-' + id);
    const field = document.getElementById(id);
    if (errEl) errEl.textContent = message || '';
    if (group) group.classList.toggle('has-error', !!message);
    if (field) field.setAttribute('aria-invalid', message ? 'true' : 'false');
}

function validateOrder() {
    let ok = true;

    const name = (document.getElementById('customerName')?.value || '').trim();
    const phone = (document.getElementById('customerPhone')?.value || '').trim();
    const address = (document.getElementById('customerAddress')?.value || '').trim();

    if (!name) { setFieldError('customerName', 'Please enter your full name.'); ok = false; }
    else setFieldError('customerName', '');

    const digits = phone.replace(/[^\d]/g, '');
    if (!phone) { setFieldError('customerPhone', 'Please enter your phone number.'); ok = false; }
    else if (digits.length < 7) { setFieldError('customerPhone', 'That phone number looks too short.'); ok = false; }
    else setFieldError('customerPhone', '');

    if (!address) { setFieldError('customerAddress', 'Please enter your delivery address.'); ok = false; }
    else setFieldError('customerAddress', '');

    const paymentRadio = document.querySelector('input[name="payment"]:checked');
    const paymentMethod = paymentRadio ? paymentRadio.value : 'cod';
    if (paymentMethod === 'bkash' || paymentMethod === 'nagad') {
        const note = (document.getElementById('transactionId')?.value || '').trim();
        if (!note) { setFieldError('transactionId', 'Please enter your payment details / reference.'); ok = false; }
        else setFieldError('transactionId', '');
    }

    return ok;
}

/* ------- Place order ------- */
function placeOrder() {
    // Clear any previous countdown
    clearCountdown();

    const nameEl = document.getElementById('customerName');
    const phoneEl = document.getElementById('customerPhone');
    const addressEl = document.getElementById('customerAddress');
    const noteEl = document.getElementById('deliveryNote');
    const transactionIdEl = document.getElementById('transactionId');

    if (!nameEl || !phoneEl || !addressEl) return;

    if (!validateOrder()) {
        showToast('Please fix the highlighted fields.', 'error');
        return;
    }

    const name = nameEl.value.trim();
    const phone = phoneEl.value.trim();
    const address = addressEl.value.trim();
    const note = noteEl ? noteEl.value.trim() : '';

    const paymentRadio = document.querySelector('input[name="payment"]:checked');
    const paymentMethod = paymentRadio ? paymentRadio.value : 'cod';
    const paymentDetails = transactionIdEl ? transactionIdEl.value.trim() : '';

    const qty = currentQty();
    const available = getAvailableStock();

    if (qty < MIN_ORDER || qty > available) {
        showToast(`Sorry! Order must be ${MIN_ORDER}–${available} eggs.`, 'error');
        return;
    }

    const total = qty * PRICE_PER_EGG + DELIVERY_CHARGE;

    // Local stock + sales update (browser only; customer still sends the WhatsApp message)
    stockData.soldCount += qty;
    stockData.revenue += total;

    const now = new Date();
    stockData.sales.push({
        qty: qty,
        amount: total,
        time: now.toLocaleDateString() + ' ' + now.toLocaleTimeString(),
        customer: name,
        payment: paymentMethod
    });

    saveStockData();
    updateStockDashboard();
    renderEggs();
    updateOrderDisplay();

    // Success modal + order summary
    const orderSummary = document.getElementById('orderSummary');
    if (orderSummary) {
        orderSummary.innerHTML =
            `<div class="row"><span>👤 Customer</span><span>${escapeHtml(name)}</span></div>` +
            `<div class="row"><span>📞 Phone</span><span>${escapeHtml(phone)}</span></div>` +
            `<div class="row"><span>📍 Address</span><span>${escapeHtml(address)}</span></div>` +
            `<div class="row"><span>🥚 Eggs</span><span>${qty}</span></div>` +
            `<div class="row"><span>💳 Payment</span><span>${escapeHtml(paymentMethod === 'cod' ? 'Cash on Delivery' : paymentMethod.toUpperCase())}</span></div>` +
            `<div class="row"><span><strong>💰 Total</strong></span><span><strong>${money(total)}</strong></span></div>`;
    }

    // WhatsApp message (format preserved from the original app; Bengali kept for the shop owner)
    let messageText = `*📦 নতুন ডিমের অর্ডার এসেছে!*\n\n` +
        `👤 *কাস্টমারের নাম:* ${name}\n` +
        `📞 *মোবাইল নম্বর:* ${phone}\n` +
        `📍 *ঠিকানা:* ${address}\n`;

    if (note) messageText += `📝 *নোট:* ${note}\n`;

    messageText += `-----------------------------\n` +
        `🥚 *মোট ডিমের সংখ্যা:* ${qty} টি\n` +
        `💰 *সর্বমোট বিল:* ${CURRENCY}${total}\n` +
        `💳 *পেমেন্ট মেথড:* ${paymentMethod === 'cod' ? 'Cash on Delivery' : paymentMethod.toUpperCase()}\n`;

    if (paymentDetails) messageText += `📝 *পেমেন্ট বিবরণী:* ${paymentDetails}\n`;

    messageText += `-----------------------------\n` +
        `_অর্ডারটি ${COUNTDOWN_SECONDS} সেকেন্ড অপেক্ষার পর অটো-সাবমিট হয়েছে।_`;

    // Uses window.EGGCELLENT_CONFIG.WHATSAPP_NUMBER — NOT process.env (no bundler in a browser).
    pendingWhatsAppURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(messageText)}`;

    openModal('successModal');

    // Countdown + auto-open WhatsApp (customer still presses "send"; no backend order)
    let secondsLeft = COUNTDOWN_SECONDS;
    setText('countdownMsg', `🔄 Opening WhatsApp in ${secondsLeft}…`);

    countdownInterval = setInterval(() => {
        secondsLeft--;
        if (secondsLeft > 0) setText('countdownMsg', `🔄 Opening WhatsApp in ${secondsLeft}…`);
        else setText('countdownMsg', '🔄 Opening WhatsApp…');
    }, 1000);

    countdownTimeout = setTimeout(() => {
        clearCountdown();
        openWhatsApp();
    }, COUNTDOWN_SECONDS * 1000);
}

function openWhatsApp() {
    if (!pendingWhatsAppURL) return;
    window.open(pendingWhatsAppURL, '_blank', 'noopener');
}

function clearCountdown() {
    if (countdownInterval) { clearInterval(countdownInterval); countdownInterval = null; }
    if (countdownTimeout) { clearTimeout(countdownTimeout); countdownTimeout = null; }
}

/* ========== UPDATE STOCK DASHBOARD ========== */
function updateStockDashboard() {
    const available = getAvailableStock();

    setText('totalStock', stockData.totalStock);
    setText('soldCount', stockData.soldCount);
    setText('availableStock', available);
    setText('totalRevenue', money(stockData.revenue));
    setText('heroStock', available);

    const salesList = document.getElementById('salesList');
    if (salesList) {
        if (stockData.sales.length === 0) {
            salesList.innerHTML = '<p class="no-sales">No sales yet</p>';
        } else {
            salesList.innerHTML = stockData.sales.slice().reverse().slice(0, 10).map(sale => `
                <div class="sale-item">
                    <span>🥚 <span class="sale-qty">${escapeHtml(sale.qty)} pcs</span></span>
                    <span class="sale-amount">${money(sale.amount)}</span>
                    <span class="sale-time">${escapeHtml(sale.time)}</span>
                </div>
            `).join('');
        }
    }
}

/* ========== STOCK MANAGEMENT (Owner; optional panel) ========== */
function addStock(extra) {
    const input = document.getElementById('addStockQty');
    if (!input) return;

    if (extra !== 0) {
        let qty = (parseInt(input.value, 10) || 0) + extra;
        if (qty < 1) qty = 1;
        input.value = qty;
    } else {
        const qty = parseInt(input.value, 10);
        if (isNaN(qty) || qty < 1) { showToast('Please enter a valid quantity.', 'error'); return; }

        stockData.totalStock += qty;
        saveStockData();
        updateStockDashboard();
        renderEggs();
        updateOrderDisplay();

        input.value = '30';
        showToast(`✅ ${qty} eggs added! Total stock: ${stockData.totalStock}`, 'success');
    }
}

function resetStock() {
    if (confirm('Reset stock to 60 eggs? This will clear all sales history.')) {
        stockData = { totalStock: INITIAL_STOCK, soldCount: 0, revenue: 0, sales: [] };
        saveStockData();
        updateStockDashboard();
        renderEggs();
        const orderInput = document.getElementById('orderQuantity');
        if (orderInput) orderInput.value = String(MIN_ORDER);
        updateOrderDisplay();
    }
}

function toggleOwnerPanel() {
    const content = document.getElementById('ownerContent');
    const arrow = document.getElementById('ownerArrow');
    if (!content || !arrow) return;

    if (content.style.display === 'none') { content.style.display = 'block'; arrow.textContent = '▲'; }
    else { content.style.display = 'none'; arrow.textContent = '▼'; }
}

/* ========== MODAL + TOAST ========== */
function openModal(id) {
    const el = document.getElementById(id);
    if (el) { el.classList.add('show'); el.style.display = 'flex'; document.body.style.overflow = 'hidden'; }
}

function closeModal() {
    clearCountdown();
    const successModal = document.getElementById('successModal');
    if (successModal) { successModal.classList.remove('show'); successModal.style.display = 'none'; }
    document.body.style.overflow = '';
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) { /* fall back to console if no container */ console.log(message); return; }
    const toast = document.createElement('div');
    toast.className = 'toast ' + type;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => { toast.classList.add('leaving'); }, 3200);
    setTimeout(() => { toast.remove(); }, 3600);
}

/* ========== PAYMENT TOGGLE ========== */
function setupPaymentToggle() {
    const paymentRadios = document.querySelectorAll('input[name="payment"]');
    const bkashInfo = document.getElementById('bkashInfo');
    const qrImage = document.getElementById('paymentQRCode');

    if (paymentRadios.length > 0 && bkashInfo) {
        paymentRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                const val = e.target.value;
                if (val === 'bkash' || val === 'nagad') {
                    bkashInfo.style.display = 'block';
                    setText('paymentMethodName', val === 'bkash' ? 'bKash' : 'Nagad');
                    setText('paymentNumberDisplay', PAYMENT_NUMBER);
                    if (qrImage) {
                        const label = val === 'bkash' ? 'bKash-Payment-' + SHOP_NAME : 'Nagad-Payment-' + SHOP_NAME;
                        qrImage.src = 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=' + encodeURIComponent(label);
                    }
                    setFieldError('transactionId', '');
                } else {
                    bkashInfo.style.display = 'none';
                    setFieldError('transactionId', '');
                }
            });
        });
    }
}

/* ========== THEME (dark mode) ========== */
function getPreferredTheme() {
    const saved = localStorage.getItem('eggcellent_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const btn = document.getElementById('themeToggle');
    if (btn) {
        btn.textContent = theme === 'dark' ? '☀️' : '🌙';
        btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
    applySceneTheme();
}

function toggleTheme() {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    localStorage.setItem('eggcellent_theme', next);
    applyTheme(next);
}

/* ========== SCROLL REVEAL ========== */
function setupScrollReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        els.forEach(el => el.classList.add('in'));
        return;
    }
    const obs = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) { entry.target.classList.add('in'); observer.unobserve(entry.target); }
        });
    }, { threshold: 0.12 });
    els.forEach(el => obs.observe(el));
}

/* ========== MOBILE NAV ========== */
function setupNav() {
    const navToggle = document.getElementById('navToggle');
    const nav = document.getElementById('nav');
    if (!navToggle || !nav) return;

    navToggle.addEventListener('click', () => {
        const open = nav.classList.toggle('open');
        navToggle.setAttribute('aria-expanded', String(open));
        navToggle.textContent = open ? '✕' : '☰';
    });

    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
        nav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.textContent = '☰';
    }));
}

/* ========== APP INITIALIZATION ========== */
function initApp() {
    // Theme first (avoid flash)
    applyTheme(getPreferredTheme());
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) themeToggle.addEventListener('click', toggleTheme);

    // Stock + static bits from config
    loadStockData();
    setText('pricePerEgg', money(PRICE_PER_EGG));
    setText('deliveryCharge', money(DELIVERY_CHARGE));
    setText('heroPrice', money(PRICE_PER_EGG));
    setText('heroDelivery', money(DELIVERY_CHARGE));
    setText('heroStatPrice', money(PRICE_PER_EGG));
    setText('heroStatDelivery', money(DELIVERY_CHARGE));
    setText('heroStatMin', MIN_ORDER);
    setText('paymentNumberDisplay', PAYMENT_NUMBER);
    setText('footerHotline', CONFIG.HOTLINE || '01XXX-XXXXXX');
    setText('footerAddress', CONFIG.ADDRESS || 'Your farm address, City');
    setText('footerTagline', CONFIG.TAGLINE || 'Farm Fresh • Organic • Direct to Your Door');
    setText('year', new Date().getFullYear());

    const footerEmail = document.getElementById('footerEmail');
    if (footerEmail && CONFIG.EMAIL) { footerEmail.textContent = CONFIG.EMAIL; footerEmail.href = 'mailto:' + CONFIG.EMAIL; }

    // WhatsApp footer link (direct shop number if configured)
    const footerWa = document.getElementById('footerWaLink');
    if (footerWa) footerWa.href = WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}` : '#order';
    const footerWaOrder = document.getElementById('footerWhatsApp');
    if (footerWaOrder) footerWaOrder.href = '#order';

    updateStockDashboard();
    if (typeof THREE !== 'undefined') initThreeJS(); else renderEggs();

    setupPaymentToggle();
    setupNav();
    setupScrollReveal();

    // Wire order controls
    const orderForm = document.getElementById('orderForm');
    if (orderForm) orderForm.addEventListener('submit', (e) => { e.preventDefault(); placeOrder(); });

    const qtyInput = document.getElementById('orderQuantity');
    if (qtyInput) {
        qtyInput.min = String(MIN_ORDER);
        qtyInput.addEventListener('input', updateOrderDisplay);
        qtyInput.addEventListener('change', updateOrderDisplay);
        qtyInput.addEventListener('blur', () => {
            let v = parseInt(qtyInput.value, 10);
            if (isNaN(v)) v = MIN_ORDER;
            qtyInput.value = Math.max(0, Math.min(v, getAvailableStock()));
            updateOrderDisplay();
        });
    }

    const qtyMinus = document.getElementById('qtyMinus');
    const qtyPlus = document.getElementById('qtyPlus');
    if (qtyMinus) qtyMinus.addEventListener('click', () => updateOrderQuantity(-1));
    if (qtyPlus) qtyPlus.addEventListener('click', () => updateOrderQuantity(1));

    document.querySelectorAll('.quick-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const qty = parseInt(btn.getAttribute('data-qty') || btn.textContent, 10);
            setOrderQuantity(qty);
        });
    });

    // Modal close
    const modalClose = document.getElementById('modalClose');
    const modalDone = document.getElementById('modalDoneBtn');
    const openWa = document.getElementById('openWhatsAppBtn');
    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modalDone) modalDone.addEventListener('click', closeModal);
    if (openWa) openWa.addEventListener('click', openWhatsApp);

    const successModal = document.getElementById('successModal');
    if (successModal) successModal.addEventListener('click', (e) => { if (e.target === successModal) closeModal(); });

    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

    // Clear field errors on edit
    ['customerName', 'customerPhone', 'customerAddress', 'transactionId'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('input', () => setFieldError(id, ''));
    });

    updateOrderDisplay();

    // Hide loading screen
    const loader = document.getElementById('loadingScreen');
    if (loader) loader.classList.add('hidden');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
