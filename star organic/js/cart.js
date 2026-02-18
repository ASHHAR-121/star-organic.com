// ========== CART.JS ==========
const CartModule = {
    cart: [],
    
    init() {
        // Load cart from localStorage
        const savedCart = localStorage.getItem('starOrganicCart');
        if (savedCart) {
            this.cart = JSON.parse(savedCart);
        }
        this.updateCartUI();
    },
    
    addItem(product) {
        // Ensure image path is correct
        let imagePath = product.image;
        
        // If image path doesn't start with http or /, add leading slash
        if (imagePath && !imagePath.startsWith('http') && !imagePath.startsWith('/')) {
            imagePath = '/' + imagePath;
        }
        
        // Check if item already exists
        const existingItem = this.cart.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                id: product.id,
                name: product.name,
                price: parseFloat(product.price),
                image: imagePath,
                quantity: 1
            });
        }
        
        this.saveCart();
        this.updateCartUI();
        this.showToast(`${product.name} added to cart!`);
    },
    
    removeItem(productId) {
        this.cart = this.cart.filter(item => item.id !== productId);
        this.saveCart();
        this.updateCartUI();
    },
    
    updateQuantity(productId, quantity) {
        const item = this.cart.find(item => item.id === productId);
        if (item) {
            item.quantity = parseInt(quantity);
            if (item.quantity <= 0) {
                this.removeItem(productId);
                return;
            }
            this.saveCart();
            this.updateCartUI();
        }
    },
    
    clearCart() {
        this.cart = [];
        this.saveCart();
        this.updateCartUI();
    },
    
    getTotal() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    },
    
    getItemCount() {
        return this.cart.reduce((count, item) => count + item.quantity, 0);
    },
    
    saveCart() {
        localStorage.setItem('starOrganicCart', JSON.stringify(this.cart));
    },
    
    updateCartUI() {
        // Update cart count badge
        const cartCountEl = document.getElementById('cartCount');
        if (cartCountEl) {
            cartCountEl.textContent = this.getItemCount();
        }
        
        // Update cart modal content
        const cartBody = document.getElementById('cartBody');
        const cartTotal = document.getElementById('cartTotal');
        
        if (cartBody) {
            if (this.cart.length === 0) {
                cartBody.innerHTML = '<p class="text-center py-4 text-muted">Your cart is empty.</p>';
            } else {
                cartBody.innerHTML = this.cart.map(item => {
                    // Check if image exists, use placeholder if not
                    const imgSrc = item.image || 'images/placeholder.jpg';
                    
                    return `
                    <div class="cart-item" style="display: flex; align-items: center; padding: 15px; border-bottom: 1px solid #eee; gap: 15px;">
                       <div class="cart-item-info" style="flex: 1;">
                            <div class="cart-item-title" style="font-weight: 600; margin-bottom: 0.25rem;">${item.name}</div>
                            <div class="cart-item-price" style="color: #7f8c8d; font-size: 0.9rem;">$${item.price.toFixed(2)}</div>
                        </div>
                        <div class="qty-control" style="display: flex; align-items: center; gap: 10px;">
                            <button class="btn btn-sm btn-outline-secondary" onclick="CartModule.updateQuantity('${item.id}', ${item.quantity - 1})">-</button>
                            <input type="number" class="qty-input" value="${item.quantity}" min="1" style="width: 50px; text-align: center;" onchange="CartModule.updateQuantity('${item.id}', this.value)">
                            <button class="btn btn-sm btn-outline-secondary" onclick="CartModule.updateQuantity('${item.id}', ${item.quantity + 1})">+</button>
                        </div>
                        <button class="btn btn-sm btn-danger" onclick="CartModule.removeItem('${item.id}')"><i class="fas fa-trash"></i></button>
                    </div>
                `}).join('');
            }
        }
        
        if (cartTotal) {
            cartTotal.textContent = this.getTotal().toFixed(2);
        }
    },
    
    openModal() {
        const modalEl = document.getElementById('cartModal');
        if (modalEl) {
            const modal = new bootstrap.Modal(modalEl);
            modal.show();
        }
    },
    
    placeOrder() {
        if (this.cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }
        
        // Show success message
        this.showToast('Order placed successfully! Thank you for your purchase.');
        
        // Clear cart
        this.clearCart();
        
        // Close modal
        const modalEl = document.getElementById('cartModal');
        if (modalEl) {
            const modal = bootstrap.Modal.getInstance(modalEl);
            if (modal) modal.hide();
        }
    },
    
    showToast(message) {
        const toastEl = document.getElementById('orderToast');
        const toastBody = document.getElementById('orderToastBody');
        
        if (toastEl && toastBody) {
            toastBody.textContent = message;
            const toast = new bootstrap.Toast(toastEl, { delay: 3000 });
            toast.show();
        }
    }
};