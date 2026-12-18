import React from 'react';
.navbar{
    background-color: #6A1B9A;
    padding: 15px;
}

function Navbar() {
  return (
    <nav className="navbar">
        
      <h2>Women Support Portal</h2>
      <div className="nav-links">
      
        <a href="/">Home</a>
        <a href="/resources">Resources</a>
        <a href="/admin-login">Admin Login</a>
        </div>
      
    </nav>
  );
}
export default Navbar;