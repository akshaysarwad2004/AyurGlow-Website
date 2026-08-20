/* ==========================================================================
   AyurGlow - Interactive JavaScript Core Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================================================
    // 1. Tricolor Ambient Particle Canvas Background
    // ==========================================================================
    const canvas = document.getElementById('particleCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;

        window.addEventListener('resize', () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        });

        const particleColors = ['#E65100', '#D4AF37', '#1B5E20', '#FFFFFF'];
        const particles = [];
        const particleCount = 40;

        class Particle {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.radius = Math.random() * 2.5 + 1;
                this.color = particleColors[Math.floor(Math.random() * particleColors.length)];
                this.vx = (Math.random() - 0.5) * 0.4;
                this.vy = -Math.random() * 0.6 - 0.2;
                this.alpha = Math.random() * 0.5 + 0.2;
            }

            draw() {
                ctx.save();
                ctx.globalAlpha = this.alpha;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = this.color;
                ctx.shadowBlur = 8;
                ctx.shadowColor = this.color;
                ctx.fill();
                ctx.restore();
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;
                if (this.y < -10) {
                    this.y = height + 10;
                    this.x = Math.random() * width;
                }
                if (this.x < -10 || this.x > width + 10) {
                    this.x = Math.random() * width;
                }
            }
        }

        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }

        function animateParticles() {
            ctx.clearRect(0, 0, width, height);
            particles.forEach(p => {
                p.update();
                p.draw();
            });
            requestAnimationFrame(animateParticles);
        }

        animateParticles();
    }

    // ==========================================================================
    // 2. Shopping Cart & Promo Code System
    // ==========================================================================
    let cart = [];
    let appliedDiscountPercentage = 0; // Set via FREEDOM79

    const cartToggle = document.getElementById('cart-toggle');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartOverlay = document.getElementById('cart-overlay');
    const closeCart = document.getElementById('close-cart');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartCountDisplay = document.getElementById('cart-count');
    const cartSubtotalDisplay = document.getElementById('cart-subtotal-val');
    const cartTotalDisplay = document.getElementById('cart-total-val');
    const discountRow = document.getElementById('discountRow');
    const discountValDisplay = document.getElementById('cart-discount-val');
    const promoInput = document.getElementById('promoInput');
    const applyPromoBtn = document.getElementById('applyPromoBtn');
    const promoMessage = document.getElementById('promoMessage');
    const checkoutBtn = document.getElementById('checkoutBtn');

    // Cart Sidebar Toggles
    function openCartSidebar() {
        cartSidebar.classList.add('active');
        cartOverlay.classList.add('active');
        cartSidebar.setAttribute('aria-hidden', 'false');
    }

    function closeCartSidebar() {
        cartSidebar.classList.remove('active');
        cartOverlay.classList.remove('active');
        cartSidebar.setAttribute('aria-hidden', 'true');
    }

    if (cartToggle) cartToggle.addEventListener('click', openCartSidebar);
    if (closeCart) closeCart.addEventListener('click', closeCartSidebar);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCartSidebar);

    // Add To Cart Listener (Event Delegation for all buttons)
    document.body.addEventListener('click', (e) => {
        const btn = e.target.closest('.add-to-cart-btn');
        if (btn) {
            e.preventDefault();
            
            // Extract item details
            let id = btn.dataset.id;
            let name = btn.dataset.name;
            let price = parseInt(btn.dataset.price);
            let img = btn.dataset.img;

            if (!id) {
                const card = btn.closest('.card');
                if (card) {
                    id = card.dataset.id;
                    name = card.dataset.name;
                    price = parseInt(card.dataset.price);
                    const imgEl = card.querySelector('img');
                    img = imgEl ? imgEl.src : 'images/kumkumadi.png';
                }
            }

            if (id && name && price) {
                addItemToCart(id, name, price, img);
                openCartSidebar();
                showToast(`✨ Added "${name}" to your ritual cart!`);
            }
        }
    });

    function addItemToCart(id, name, price, img) {
        const existingItem = cart.find(item => item.id === id);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id,
                name,
                price,
                img: img || 'images/kumkumadi.png',
                quantity: 1
            });
        }
        updateCartUI();
    }

    function updateCartUI() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountDisplay.textContent = totalItems;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="empty-message">
                    <div class="empty-cart-icon">🌿</div>
                    <p>Your skincare cart is empty.</p>
                    <a href="#products" class="btn btn-secondary btn-sm" id="shopNowCartBtn">Explore Products</a>
                </div>
            `;
            cartSubtotalDisplay.textContent = '₹0';
            cartTotalDisplay.textContent = '₹0';
            if (discountRow) discountRow.style.display = 'none';
            return;
        }

        cartItemsContainer.innerHTML = '';
        let subtotal = 0;

        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;

            const row = document.createElement('div');
            row.classList.add('cart-item-row');
            row.innerHTML = `
                <img src="${item.img}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-info">
                    <strong>${item.name}</strong>
                    <span class="cart-item-price">₹${item.price.toLocaleString('en-IN')}</span>
                    <div class="cart-qty-controls">
                        <button class="qty-btn dec-qty" data-id="${item.id}">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn inc-qty" data-id="${item.id}">+</button>
                    </div>
                </div>
                <button class="remove-item-btn" data-id="${item.id}" style="background:none;border:none;color:#999;cursor:pointer;font-size:1.1rem;">&times;</button>
            `;
            cartItemsContainer.appendChild(row);
        });

        // Quantity & Removal click handlers
        cartItemsContainer.querySelectorAll('.inc-qty').forEach(b => {
            b.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                const item = cart.find(i => i.id === id);
                if (item) { item.quantity++; updateCartUI(); }
            });
        });

        cartItemsContainer.querySelectorAll('.dec-qty').forEach(b => {
            b.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                const item = cart.find(i => i.id === id);
                if (item) {
                    item.quantity--;
                    if (item.quantity <= 0) {
                        cart = cart.filter(i => i.id !== id);
                    }
                    updateCartUI();
                }
            });
        });

        cartItemsContainer.querySelectorAll('.remove-item-btn').forEach(b => {
            b.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                cart = cart.filter(i => i.id !== id);
                updateCartUI();
                showToast('Item removed from cart');
            });
        });

        // Discount calculation
        const discountAmount = Math.round((subtotal * appliedDiscountPercentage) / 100);
        const finalTotal = subtotal - discountAmount;

        cartSubtotalDisplay.textContent = `₹${subtotal.toLocaleString('en-IN')}`;
        cartTotalDisplay.textContent = `₹${finalTotal.toLocaleString('en-IN')}`;

        if (appliedDiscountPercentage > 0 && discountRow) {
            discountRow.style.display = 'flex';
            discountValDisplay.textContent = `-₹${discountAmount.toLocaleString('en-IN')}`;
        } else if (discountRow) {
            discountRow.style.display = 'none';
        }
    }

    // Apply Promo Code
    if (applyPromoBtn && promoInput) {
        applyPromoBtn.addEventListener('click', () => {
            const code = promoInput.value.trim().toUpperCase();
            if (code === 'FREEDOM79') {
                appliedDiscountPercentage = 20;
                promoMessage.className = 'promo-message success';
                promoMessage.textContent = '🎉 Code FREEDOM79 applied! 20% Discount active.';
                showToast('🇮🇳 FREEDOM79 promo code applied: 20% OFF!');
                updateCartUI();
            } else if (code === '') {
                promoMessage.className = 'promo-message error';
                promoMessage.textContent = 'Please enter a valid code.';
            } else {
                appliedDiscountPercentage = 0;
                promoMessage.className = 'promo-message error';
                promoMessage.textContent = 'Invalid promo code. Try FREEDOM79';
                updateCartUI();
            }
        });
    }

    // Checkout button demo action
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                showToast('Your cart is empty! Add products first.');
                return;
            }
            alert('🎉 Thank you for celebrating Independence Day with AyurGlow!\n\nYour order is ready for dispatch across India with Free Express Delivery.');
            cart = [];
            appliedDiscountPercentage = 0;
            if (promoInput) promoInput.value = '';
            if (promoMessage) promoMessage.textContent = '';
            updateCartUI();
            closeCartSidebar();
        });
    }

    // ==========================================================================
    // 3. Product Search & Category Filtering
    // ==========================================================================
    const searchInput = document.getElementById('productSearch');
    const clearSearchBtn = document.getElementById('clearSearch');
    const noResultsMsg = document.getElementById('noResultsMessage');
    const filterChips = document.querySelectorAll('.filter-chip');
    const productCards = document.querySelectorAll('#productGrid .product-card');

    let activeFilterCategory = 'all';

    function filterProducts() {
        const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
        let visibleCount = 0;

        productCards.forEach(card => {
            const name = card.dataset.name.toLowerCase();
            const category = card.dataset.category.toLowerCase();
            const textContent = card.innerText.toLowerCase();

            const matchesQuery = name.includes(query) || textContent.includes(query);
            const matchesCategory = (activeFilterCategory === 'all') || category.includes(activeFilterCategory);

            if (matchesQuery && matchesCategory) {
                card.style.display = 'flex';
                visibleCount++;
            } else {
                card.style.display = 'none';
            }
        });

        if (clearSearchBtn) {
            clearSearchBtn.style.display = query.length > 0 ? 'block' : 'none';
        }

        if (noResultsMsg) {
            noResultsMsg.style.display = (visibleCount === 0) ? 'block' : 'none';
        }
    }

    if (searchInput) {
        searchInput.addEventListener('input', filterProducts);
    }

    if (clearSearchBtn) {
        clearSearchBtn.addEventListener('click', () => {
            searchInput.value = '';
            filterProducts();
            searchInput.focus();
        });
    }

    filterChips.forEach(chip => {
        chip.addEventListener('click', () => {
            filterChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            activeFilterCategory = chip.dataset.filter;
            filterProducts();
        });
    });

    // ==========================================================================
    // 4. 3D Ingredient Flip Card Touch Support
    // ==========================================================================
    document.querySelectorAll('.flip-card').forEach(card => {
        card.addEventListener('click', function() {
            this.classList.toggle('hover');
        });
    });

    // ==========================================================================
    // 5. Interactive Ayurvedic Skin Dosha Quiz Engine
    // ==========================================================================
    const quizCards = document.querySelectorAll('.quiz-card');
    const doshaResultBox = document.getElementById('doshaResult');
    const resBadge = document.getElementById('resBadge');
    const resTitle = document.getElementById('resTitle');
    const resDesc = document.getElementById('resDesc');
    const resCta = document.getElementById('resCta');

    const doshaData = {
        vata: {
            badge: 'Vata Profile (Air & Ether)',
            title: 'Deep Hydration & Nourishing Elixirs',
            desc: 'Vata skin requires rich, warming oils and deep moisture to prevent dryness and early fine lines. We recommend Kumkumadi Miraculous Saffron Face Oil.',
            link: '#products'
        },
        pitta: {
            badge: 'Pitta Profile (Fire & Water)',
            title: 'Cooling, Soothing & Purifying Care',
            desc: 'Pitta skin needs calming botanicals like Neem, Sandalwood, and Aloe to control redness and sensitive breakouts. We recommend Sandalwood Ubtan & Neem Cleanser.',
            link: '#products'
        },
        kapha: {
            badge: 'Kapha Profile (Earth & Water)',
            title: 'Detoxifying & Clarifying Rituals',
            desc: 'Kapha skin thrives with light, stimulating formulations to clear excess sebum and refine open pores. We recommend Purifying Neem & Turmeric Cleanser.',
            link: '#products'
        }
    };

    quizCards.forEach(card => {
        card.addEventListener('click', () => {
            quizCards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');

            const doshaKey = card.dataset.dosha;
            const info = doshaData[doshaKey];

            if (info && doshaResultBox) {
                resBadge.textContent = info.badge;
                resTitle.textContent = info.title;
                resDesc.textContent = info.desc;
                resCta.href = info.link;
                doshaResultBox.style.display = 'block';
                doshaResultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        });
    });

    // ==========================================================================
    // 6. Form Validation & Consultation Handler
    // ==========================================================================
    const ayurvedaForm = document.getElementById('ayurvedaForm');
    const formSuccessAlert = document.getElementById('formSuccess');

    if (ayurvedaForm) {
        ayurvedaForm.addEventListener('submit', (e) => {
            e.preventDefault();

            let isValid = true;
            const nameInput = document.getElementById('fullName');
            const emailInput = document.getElementById('email');
            const phoneInput = document.getElementById('phone');
            const skinSelect = document.getElementById('skinType');
            const messageInput = document.getElementById('message');

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            const phoneRegex = /^[6-9]\d{9}$/;

            function checkValidity(element, condition) {
                const group = element.closest('.form-group');
                if (condition) {
                    group.classList.remove('invalid');
                } else {
                    group.classList.add('invalid');
                    isValid = false;
                }
            }

            checkValidity(nameInput, nameInput.value.trim().length >= 3);
            checkValidity(emailInput, emailRegex.test(emailInput.value.trim()));
            checkValidity(phoneInput, phoneRegex.test(phoneInput.value.trim()));
            checkValidity(skinSelect, skinSelect.value !== "");
            checkValidity(messageInput, messageInput.value.trim() !== "");

            if (isValid) {
                if (formSuccessAlert) formSuccessAlert.classList.add('show');
                showToast('✨ Consultation requested successfully!');
                ayurvedaForm.reset();
                setTimeout(() => {
                    if (formSuccessAlert) formSuccessAlert.classList.remove('show');
                }, 6000);
            } else {
                if (formSuccessAlert) formSuccessAlert.classList.remove('show');
            }
        });
    }

    // ==========================================================================
    // 7. Toast Notification Alert Generator
    // ==========================================================================
    function showToast(message) {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<span>🇮🇳</span> <span>${message}</span>`;

        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => toast.remove(), 300);
        }, 3500);
    }

    // ==========================================================================
    // 8. Mobile Navigation Drawer Toggle
    // ==========================================================================
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.getElementById('navLinks');

    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
            });
        });
    }

});
