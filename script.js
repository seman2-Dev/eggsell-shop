// ========== STOCK MANAGEMENT SYSTEM ==========
const PRICE_PER_EGG = 12;
const DELIVERY_CHARGE = 5; // Flat delivery charge per order

// Initial stock (you bought 2 cases = 60 eggs)
let stockData = {
    totalStock: 60,      // Total eggs added to stock
    soldCount: 0,        // Total eggs sold
    revenue: 0,          // Total revenue
    sales: []            // Sales history
};

// Load from localStorage if exists
function loadStockData() {
    const saved = localStorage.getItem('eggcellent_stock');
    if (saved) {
        stockData = JSON.parse(saved);
    }
}

// Save to localStorage
function saveStockData() {
    localStorage.setItem('eggcellent_stock', JSON.stringify(stockData));
}

// Get available stock
function getAvailableStock() {
    return stockData.totalStock - stockData.soldCount;
}

// ========== THREE.JS 3D EGG DISPLAY ==========
let scene, camera, renderer, eggs = [], controls;
let eggGeometry, brownMaterial, whiteMaterial, trayGeometry, trayMaterial;

function initThreeJS() {
    const container = document.getElementById('eggContainer');
    if(!container) return;
    
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xfcf8f2); 
    
    camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(0, 8, 11); 
    
    renderer = new THREE.WebGLRenderer({ antialias: true });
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

    brownMaterial = new THREE.MeshStandardMaterial({
        color: 0xD2B48C, 
        roughness: 0.6,  
        metalness: 0.1
    });

    whiteMaterial = new THREE.MeshStandardMaterial({
        color: 0xFAFAFA,
        roughness: 0.5,
        metalness: 0.05
    });

    trayGeometry = new THREE.CylinderGeometry(0.2, 0.15, 0.1, 16);
    trayMaterial = new THREE.MeshStandardMaterial({ color: 0x2d2d2d, roughness: 0.8});

    renderEggs();
    
    window.addEventListener('resize', () => {
        if(container && camera && renderer) {
            camera.aspect = container.clientWidth / container.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.clientWidth, container.clientHeight);
        }
    });
    
    function animate() {
        requestAnimationFrame(animate);
        if(controls) controls.update(); 
        if(renderer && scene && camera) renderer.render(scene, camera);
    }
    animate();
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

function arrangeEggs(count) {
    eggs.forEach(egg => scene.remove(egg));
    eggs = [];
    
    if (count === 0) return;

    const cols = 6;
    const rows = 5;
    const spacing = 0.84; 
    
    const localOffsetX = -((cols - 1) * spacing) / 2;
    const localOffsetZ = -((rows - 1) * spacing) / 2;

    let eggIndex = 0;

    const trayPositions = [
        { x: -2.8, z: 0 }, 
        { x: 2.8,  z: 0 }  
    ];

    const trayMat = new THREE.MeshStandardMaterial({ 
        color: 0xe6ccb2,  
        roughness: 0.9,   
        metalness: 0.02
    });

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
                    pillar.position.set(x + spacing/2, -0.14, z + spacing/2);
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
    
    if(controls) {
        controls.target.set(0, 0, 0);
    }
}

function renderEggs() {
    const available = getAvailableStock();
    arrangeEggs(available);
    
    if(document.getElementById('displayStockCount')) document.getElementById('displayStockCount').textContent = available;
    if(document.getElementById('maxOrderHint')) document.getElementById('maxOrderHint').textContent = available;
    
    const orderInput = document.getElementById('orderQuantity');
    if (orderInput) {
        if (parseInt(orderInput.value) > available) {
            orderInput.value = available > 0 ? available : 0;
        }
        orderInput.max = available;
    }
    
    updateOrderDisplay();
}

// ========== ORDER MANAGEMENT ==========

// সমস্যা ২ সমাধান: প্লাস/মাইনাস বাটনের জন্য এই ফাংশনটি যোগ করা হলো
function updateOrderQuantity(amount) {
    const orderInput = document.getElementById('orderQuantity');
    if (!orderInput) return;
    
    let currentQty = parseInt(orderInput.value) || 0;
    let newQty = currentQty + amount;
    
    const available = getAvailableStock();
    
    // লিমিট চেক (সর্বনিম্ন ০, সর্বোচ্চ এভেইলেবল স্টক)
    if (newQty < 0) newQty = 0;
    if (newQty > available) newQty = available;
    
    orderInput.value = newQty;
    updateOrderDisplay();
}

function updateOrderDisplay() {
    const qtyInput = document.getElementById('orderQuantity');
    const qty = qtyInput ? (parseInt(qtyInput.value) || 0) : 0;
    const total = qty * PRICE_PER_EGG + (qty > 0 ? DELIVERY_CHARGE : 0);
    
    if(document.getElementById('orderQtyDisplay')) document.getElementById('orderQtyDisplay').textContent = qty + ' pcs';
    if(document.getElementById('orderTotalDisplay')) document.getElementById('orderTotalDisplay').textContent = '৳' + total;
    if(document.getElementById('orderBtnPrice')) document.getElementById('orderBtnPrice').textContent = '৳' + total;
    if(document.getElementById('paymentAmount')) document.getElementById('paymentAmount').textContent = '৳' + total;
    
    const orderBtn = document.querySelector('.order-btn') || document.getElementById('orderBtn');
    const outOfStockMsg = document.getElementById('outOfStockMsg');
    
    const available = getAvailableStock();
    
    if (available === 0 || qty < 4 || qty > available) {
        if(orderBtn) orderBtn.disabled = true;
        if(outOfStockMsg) outOfStockMsg.style.display = 'block';
    } else {
        if(orderBtn) orderBtn.disabled = false;
        if(outOfStockMsg) outOfStockMsg.style.display = 'none';
    }
    
    highlightQuickBtn(qty);
}

// সমস্যা ১ সমাধান: নাম ও ঠিকানা কড়া ভ্যালিডেশন দেওয়া হলো
function placeOrder() {    const nameEl = document.getElementById('customerName');
    const phoneEl = document.getElementById('customerPhone');
    const addressEl = document.getElementById('customerAddress');
    const noteEl = document.getElementById('deliveryNote');
    const transactionIdEl = document.getElementById('transactionId'); // টেক্সটএরিয়া হিসেবে কাজ করবে

    if (!nameEl || nameEl.value.trim() === "" || !phoneEl || phoneEl.value.trim() === "" || !addressEl || addressEl.value.trim() === "") {
        alert("❌ দয়া করে নাম, মোবাইল নম্বর এবং ডেলিভারি ঠিকানা সম্পূর্ণ পূরণ করুন।");
        return;
    }

    const name = nameEl.value.trim();
    const phone = phoneEl.value.trim();
    const address = addressEl.value.trim();
    const note = noteEl ? noteEl.value.trim() : "";

    const paymentRadio = document.querySelector('input[name="payment"]:checked');
    const paymentMethod = paymentRadio ? paymentRadio.value : "cod";

    // বিকাশ/নগদ সিলেক্ট করা থাকলে বিবরণী বক্স খালি রাখা যাবে না
    if ((paymentMethod === 'bkash' || paymentMethod === 'nagad') && (!transactionIdEl || transactionIdEl.value.trim() === "")) {
        alert("❌ পেমেন্ট সম্পন্ন করে বিবরণী বক্সে আপনার নাম ও পেমেন্টের তথ্য লিখুন।");
        if(transactionIdEl) transactionIdEl.focus();
        return;
    }
    const paymentDetails = transactionIdEl ? transactionIdEl.value.trim() : "";

    const qtyInput = document.getElementById('orderQuantity');
    const qty = qtyInput ? parseInt(qtyInput.value) : 0;

    if (qty < 4 || qty > getAvailableStock()) {
        alert("❌ দুঃখিত! অর্ডারের পরিমাণে সমস্যা রয়েছে।");
        return;
    }

    const total = qty * PRICE_PER_EGG + DELIVERY_CHARGE;

    // ডাটাবেজ/লোকালস্টোরেজ আপডেট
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

    // সাকসেস স্ক্রিন পপআপ (৩ সেকেন্ড টাইমার সহ)
    const successModal = document.getElementById('successModal');
    if (successModal) {
        successModal.innerHTML = `
            <div style="background: white; border-radius: 30px; padding: 40px; text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,0.15); max-width: 450px; margin: auto;">
                <div style="font-size: 5rem; margin-bottom: 20px;">🥚✨</div>
                <h1 style="color: #5d3a1a; margin-bottom: 10px; font-family: 'Segoe UI', sans-serif;">অর্ডারটি সম্পন্ন হয়েছে!</h1>
                <p style="color: #8b6914; margin-bottom: 15px;">EggCellent কে বেছে নেওয়ার জন্য ধন্যবাদ।</p>
                <p style="background: #fff3cd; color: #856404; padding: 10px; border-radius: 10px; font-weight: 600;" id="countdownMsg">
                    🔄 ৩ সেকেন্ডের মধ্যে আপনাকে হোয়াটসঅ্যাপে রিডাইরেক্ট করা হচ্ছে...
                </p>
            </div>
        `;
        successModal.classList.add('show');
        successModal.style.display = 'flex'; 
    }


    // হোয়াটসঅ্যাপ মেসেজ ফরম্যাট
    const myWhatsAppNumber = (process.env.CONTUCT_NUMBER); // আপনার হোয়াটসঅ্যাপ নম্বর
    let messageText = `*📦 নতুন ডিমের অর্ডার এসেছে!*\n\n` +
                        `👤 *কাস্টমারের নাম:* ${name}\n` +
                        `📞 *মোবাইল নম্বর:* ${phone}\n` +
                        `📍 *ঠিকানা:* ${address}\n`;

    if(note) messageText += `📝 *নোট:* ${note}\n`;

    messageText += `-----------------------------\n` +
                    `🥚 *মোট ডিমের সংখ্যা:* ${qty} টি\n` +
                    `💰 *সর্বমোট বিল:* ৳${total}\n` +
                    `💳 *পেমেন্ট মেথড:* ${paymentMethod === 'cod' ? 'Cash on Delivery' : paymentMethod.toUpperCase()}\n`;

    if(paymentDetails) messageText += `📝 *পেমেন্ট বিবরণী:* ${paymentDetails}\n`;

    messageText += `-----------------------------\n` +
                    `_অর্ডারটি ৩ সেকেন্ড অপেক্ষার পর অটো-সাবমিট হয়েছে।_`;

    const whatsappURL = `https://wa.me/${myWhatsAppNumber}?text=${encodeURIComponent(messageText)}`;

    // ৩ সেকেন্ডের কাউন্টডাউন লজিক
    let secondsLeft = 3;
    const countdownInterval = setInterval(() => {
        secondsLeft--;
        const msgEl = document.getElementById('countdownMsg');
        if (msgEl && secondsLeft > 0) {
            msgEl.textContent = `🔄 ${secondsLeft} সেকেন্ডের মধ্যে আপনাকে হোয়াটসঅ্যাপে রিডাইরেক্ট করা হচ্ছে...`;
        }
    }, 1000);

    setTimeout(() => {
        clearInterval(countdownInterval);
        closeModal();
        window.open(whatsappURL, '_blank');
    }, 3000);
}
function setOrderQuantity(count) {
    const available = getAvailableStock();
    const finalCount = Math.min(count, available);
    const orderInput = document.getElementById('orderQuantity');
    if(orderInput) orderInput.value = finalCount > 0 ? finalCount : 0;
    updateOrderDisplay();
    highlightQuickBtn(finalCount);
}

function highlightQuickBtn(count) {
    document.querySelectorAll('.quick-btn').forEach(btn => {
        btn.classList.remove('active');
        if (parseInt(btn.textContent) === count) {
            btn.classList.add('active');
        }
    });
}

// ========== UPDATE STOCK DASHBOARD ==========
function updateStockDashboard() {
    const available = getAvailableStock();
    
    if(document.getElementById('totalStock')) document.getElementById('totalStock').textContent = stockData.totalStock;
    if(document.getElementById('soldCount')) document.getElementById('soldCount').textContent = stockData.soldCount;
    if(document.getElementById('availableStock')) document.getElementById('availableStock').textContent = available;
    if(document.getElementById('totalRevenue')) document.getElementById('totalRevenue').textContent = '৳' + stockData.revenue;
    
    const salesList = document.getElementById('salesList');
    if(salesList) {
        if (stockData.sales.length === 0) {
            salesList.innerHTML = '<p class="no-sales">No sales yet</p>';
        } else {
            salesList.innerHTML = stockData.sales.slice().reverse().slice(0, 10).map(sale => `
                <div class="sale-item">
                    <span>🥚 <span class="sale-qty">${sale.qty} pcs</span></span>
                    <span class="sale-amount">৳${sale.amount}</span>
                    <span class="sale-time">${sale.time}</span>
                </div>
            `).join('');
        }
    }
}

// ========== STOCK MANAGEMENT (Owner) ==========
function addStock(extra) {
    const input = document.getElementById('addStockQty');
    if(!input) return;
    let qty;
    
    if (extra !== 0) {
        qty = parseInt(input.value) + extra;
        if (qty < 1) qty = 1;
        input.value = qty;
    } else {
        qty = parseInt(input.value);
        if (isNaN(qty) || qty < 1) {
            alert('Please enter a valid quantity');
            return;
        }
        
        stockData.totalStock += qty;
        saveStockData();
        updateStockDashboard();
        renderEggs();
        updateOrderDisplay();
        
        input.value = 30;
        alert(`✅ ${qty} eggs added to stock! Total stock: ${stockData.totalStock}`);
    }
}

function resetStock() {
    if (confirm('Reset stock to 60 eggs? This will clear all sales history.')) {
        stockData = {
            totalStock: 60,
            soldCount: 0,
            revenue: 0,
            sales: []
        };
        saveStockData();
        updateStockDashboard();
        renderEggs();
        const orderInput = document.getElementById('orderQuantity');
        if(orderInput) orderInput.value = 4; 
        updateOrderDisplay();
    }
}

function toggleOwnerPanel() {
    const content = document.getElementById('ownerContent');
    const arrow = document.getElementById('ownerArrow');
    if(!content || !arrow) return;
    
    if (content.style.display === 'none') {
        content.style.display = 'block';
        arrow.textContent = '▲';
    } else {
        content.style.display = 'none';
        arrow.textContent = '▼';
    }
}

function closeModal() {
    const successModal = document.getElementById('successModal');
    if (successModal) {
        successModal.classList.remove('show');
        successModal.style.display = 'none';
    }
}

// সমস্যা ৩ সমাধান: বিকাশ/নগদ সিলেক্ট করলে সেন্ড মানি প্যানেল শো করার লজিক
function setupPaymentToggle() {    const paymentRadios = document.querySelectorAll('input[name="payment"]');
    const bkashInfo = document.getElementById('bkashInfo'); 
    const qrImage = document.getElementById('paymentQRCode');

    if(paymentRadios.length > 0 && bkashInfo) {
        paymentRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                if (e.target.value === 'bkash') {
                    bkashInfo.style.display = 'block';
                    // আপনার বিকাশের নকল QR কোড ট্র্যাকিং (আপাতত API দিয়ে জেনারেট করা)
                    if(qrImage) qrImage.src = "https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=bKash-Payment-EggCellent";
                } else if (e.target.value === 'nagad') {
                    bkashInfo.style.display = 'block';
                    // আপনার নগদের নকল QR কোড ট্র্যাকিং
                    if(qrImage) qrImage.src = "https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=Nagad-Payment-EggCellent";
                } else {
                    bkashInfo.style.display = 'none';
                }
            });
        });
    }
}
// App Initialization
window.onload = function() {
    loadStockData();
    updateStockDashboard();
    if (typeof THREE !== 'undefined') {
        initThreeJS();
    }

    // পেমেন্ট মেথড টগল চালু করা
    setupPaymentToggle();
    const loader = document.querySelector('.loading-screen');
    if(loader) loader.classList.add('hidden');
};
