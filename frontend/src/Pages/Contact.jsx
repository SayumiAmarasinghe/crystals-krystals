import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './Contact.css';
import logo from '../assets/fonts/About Photos/crystal-transparent-logo.png';

//const EMAIL_KEY = process.env.EMAIL_KEY;\
const EMAIL_KEY = import.meta.env.VITE_EMAIL_KEY;

const Contact = () => {
  console.log('Formspree key:', EMAIL_KEY);
  return (
    <div className="contact-page">
      <form action={`https://formspree.io/f/${EMAIL_KEY}`} method="POST" className="form">
        <h1>Contact Form</h1>
        {/*Name Field*/}
        <div>
          <label>Name:</label>
          <input type="text" id="name" placeholder="Enter your name" name="name" required/>
        </div>

        {/*Email Field*/}
        <div>
          <label>Email:</label>
          <input type="email" id="email" placeholder="Enter your email" name="email" required/>
        </div>
      
        {/*Message Field*/}
        <div>
          <label>Message:</label>
          <textarea id="message" placeholder="Enter your message" name="message" rows="5" required/>
        </div>
        
        <button type="submit" className="submit-button">Submit</button>
      </form>
        

        {/*Contact Us*/}
        <div>
          <img src={logo} alt="Crystal's Krystals logo" className="logo"/>
          <h2>Contact Us</h2>
          <p>Instagram @crystals.krystals</p>
          <p>https://www.instagram.com/crystals.krystals/</p>
        </div>
    </div>
  );
};

export default Contact;