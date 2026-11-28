import { useMemo, useState } from 'react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { FogHero } from './components/FogHero';
import { Showcase3D } from './components/Showcase3D';
import { SaleCatalog } from './components/SaleCatalog';
import { CallCheckoutDrawer } from './components/CallCheckoutDrawer';
import { ProductQuickViewModal } from './components/ProductQuickViewModal';
import { WorkshopFooter } from './components/WorkshopFooter';
import { HARDWARE_PRODUCTS, type HardwareProduct } from './data/products';
import {
  addProductToCart,
  computeOrderTotals,
  type CartItem,
} from './utils/scrollEngine';
import { soundEngine } from './utils/soundEffects';

export default function App() {
  const [isNight, setIsNight] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] =
    useState<HardwareProduct | null>(null);

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      if (next) soundEngine.playToolClink();
      return next;
    });
  };

  const handleAddToCart = (product: HardwareProduct, quantity = 1) => {
    setCartItems((prev) => addProductToCart(prev, product, quantity));
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCartItems((prev) =>
      prev.filter((item) => item.product.id !== productId)
    );
  };

  const handleInspectIn3D = (index: number) => {
    const showcaseEl = document.getElementById('showcase');
    if (!showcaseEl) return;
    const clamped = Math.max(0, Math.min(HARDWARE_PRODUCTS.length - 1, index));
    const totalScrollable = Math.max(
      1,
      showcaseEl.offsetHeight - window.innerHeight
    );
    const targetScrollY =
      showcaseEl.offsetTop +
      (clamped / (HARDWARE_PRODUCTS.length - 1)) * totalScrollable;
    window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
  };

  const totals = useMemo(() => computeOrderTotals(cartItems), [cartItems]);
  const cartQuantities = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of cartItems) {
      map[item.product.id] = item.quantity;
    }
    return map;
  }, [cartItems]);

  const quickViewIndex = quickViewProduct
    ? HARDWARE_PRODUCTS.findIndex((p) => p.id === quickViewProduct.id)
    : 0;

  return (
    <div id="top" className="relative min-h-screen">
      {/* Full-website moving animated background */}
      <AmbientBackdrop isNight={isNight} />

      <div className="relative z-10">
        <main>
          <FogHero
            isNight={isNight}
            onToggleTime={setIsNight}
            cartCount={totals.itemCount}
            onOpenCart={() => {
              soundEngine.playOrderConfirm();
              setDrawerOpen(true);
            }}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
          />

          <Showcase3D
            isNight={isNight}
            onAddToCart={(prod) => handleAddToCart(prod, 1)}
            onOpenCart={() => {
              soundEngine.playOrderConfirm();
              setDrawerOpen(true);
            }}
          />

          <SaleCatalog
            isNight={isNight}
            onAddToCart={(prod) => handleAddToCart(prod, 1)}
            onInspectIn3D={handleInspectIn3D}
            onQuickView={(prod) => setQuickViewProduct(prod)}
            cartQuantities={cartQuantities}
          />
        </main>

        <WorkshopFooter
          isNight={isNight}
          onOpenCart={() => {
            soundEngine.playOrderConfirm();
            setDrawerOpen(true);
          }}
        />
      </div>

      <ProductQuickViewModal
        product={quickViewProduct}
        productIndex={quickViewIndex}
        isNight={isNight}
        inBagQty={
          quickViewProduct ? cartQuantities[quickViewProduct.id] || 0 : 0
        }
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
        onInspectIn3D={handleInspectIn3D}
        onOpenCart={() => {
          soundEngine.playOrderConfirm();
          setDrawerOpen(true);
        }}
      />

      <CallCheckoutDrawer
        open={drawerOpen}
        isNight={isNight}
        items={cartItems}
        onClose={() => setDrawerOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />
    </div>
  );
}
