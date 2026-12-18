import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { useEffect } from 'react';
import { Header, Footer } from './components/Layout.jsx';
import BagDrawer from './components/BagDrawer.jsx';
import { StoreProvider, useStore } from './store.jsx';
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import Product from './pages/Product.jsx';
import Search from './pages/Search.jsx';
import Wishlist from './pages/Wishlist.jsx';
import Account from './pages/Account.jsx';
import Styles from './pages/Styles.jsx';
import DesignYourOwn from './pages/DesignYourOwn.jsx';
import Craft from './pages/Craft.jsx';
import Guide, { GuideHub, GuideArticle } from './pages/Guide.jsx';
import { About, Contact, Faq, Education, SizeGuide, TrackOrder, Policy } from './pages/Info.jsx';
import Checkout from './pages/Checkout.jsx';
import OrderConfirmed from './pages/OrderConfirmed.jsx';
const Admin = lazy(() => import('./admin/Admin.jsx'));
import './styles.css';

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function Toast() {
  const { toast } = useStore();
  return <div className={`toast ${toast ? 'show' : ''}`} role="status">{toast}</div>;
}

// Store pages get the shop header/footer; /admin has its own layout.
function Shell({ children }) {
  const { pathname } = useLocation();
  if (pathname.startsWith('/admin')) return children;
  return (<><Header />{children}<Footer /><BagDrawer /><Toast /></>);
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <StoreProvider>
        <ScrollTop />
        <Shell>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop/:category" element={<Shop />} />
          <Route path="/product/:slug" element={<Product />} />
          <Route path="/search" element={<Search />} />
          <Route path="/account" element={<Account />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/engagement-ring-styles" element={<Styles />} />
          <Route path="/design-your-own" element={<DesignYourOwn />} />
          <Route path="/our-craft" element={<Craft />} />
          <Route path="/guides/engagement-rings" element={<GuideHub hub="engagement-rings" />} />
          <Route path="/guides/engagement-rings/:article" element={<GuideArticle hub="engagement-rings" />} />
          <Route path="/guides/wedding-rings" element={<GuideHub hub="wedding-rings" />} />
          <Route path="/guides/wedding-rings/:article" element={<GuideArticle hub="wedding-rings" />} />
          <Route path="/guides/:slug" element={<Guide />} />
          <Route path="/education" element={<Education />} />
          <Route path="/ring-size-guide" element={<SizeGuide />} />
          <Route path="/track-order" element={<TrackOrder />} />
          <Route path="/policies/:slug" element={<Policy />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order/:id" element={<OrderConfirmed />} />
          <Route path="/admin/*" element={<Suspense fallback={null}><Admin /></Suspense>} />
        </Routes>
        </Shell>
      </StoreProvider>
    </BrowserRouter>
  </React.StrictMode>
);
