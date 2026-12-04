import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../navbar.css';
import { JewelrySearch } from './search/JewelrySearch';

const Navbar = () => {
  const [isShopOpen, setIsShopOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="navbar-container">
      {/* Top Row: Brand Logo (Left) + Search Bar (Right) */}
      <div className="navbar-top">
        <div className="navbar-logo">
          <Link to="/">Crystal&apos;s Krystals</Link>
        </div>

        <div className="search-bar">
          <JewelrySearch onNavigate={(url) => navigate(url)} />
        </div>
      </div>

      {/* Bottom Row: Centered Navigation Links */}
      <nav aria-label="Primary" className="navbar-links">
        <Link to="/">Home</Link>

        {/* Shop Dropdown */}
        <div
          className="dropdown"
          onMouseEnter={() => setIsShopOpen(true)}
          onMouseLeave={() => setIsShopOpen(false)}
        >
          <Link to="/shop" className="dropdown-toggle">
            Shop
          </Link>

          {isShopOpen && (
            <div className="dropdown-menu">
              <div className="dropdown-submenu">
                <Link to="/shop/earrings" className="dropdown-submenu-toggle">
                  Earrings
                </Link>
                <div className="dropdown-submenu-menu">
                  <Link to="/shop/earrings/goldfilled">Gold Filled</Link>
                  <Link to="/shop/earrings/stainlesssteel">Stainless Steel</Link>
                </div>
              </div>
              <Link to="/shop/necklaces">Necklaces</Link>
              <Link to="/shop/rings">Rings</Link>
              <Link to="/shop/armcuffs">Armcuffs</Link>
              <Link to="/shop/HairAccessories">Hair Accessories</Link>
              <Link to="/shop/miscellaneous">Miscellaneous</Link>
            </div>
          )}
        </div>

        <Link to="/about">About</Link>
        <Link to="/events">Events</Link>
        <Link to="/contact">Contact Us</Link>
      </nav>
    </header>
  );
};

export default Navbar;