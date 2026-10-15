import "./Footer.css";
import{Link} from "react-router-dom";
function Footer(){
    const backToTop=()=>{
        window.scrollTo({
            top:0,
            behaviour:"smooth",

        });
    };
    return(
        <footer>
            <button className="back-to-top" onClick={backToTop}>
                Back to top
            </button>

            <div className="footer-main">
                <div className="footer-column">
                    <h3>Get to know Us</h3>
                    <a href="#">About Us</a>
                      <a href="#">Careers</a>
                        <a href="#">Our Stores</a>
                          <a href="#">Contact Us</a>
                           
                </div>

                <div className="footer-column">
                    <h3>Deals in</h3>
                   <ul>
                  <li>
                    <Link to="/category/gents">
                    Men's Clothing
                    </Link>
                  </li>
                   <li>
                    <Link to="/category/ladies">
                    Women's Clothing
                    </Link>
                  </li>
                 
                   <li>
                    <Link to="/category/hoodies">
                  Hoodies & Sweatshirts
                    </Link>
                  </li>
                   <li>
                    <Link to="/category/shirts">
                  Shirts & T-Shirts
                    </Link>
                  </li>
                   <li>
                    <Link to="/category/top-wears">
                 Top Wear 
                    </Link>
                  </li>
                   <li>
                    <Link to="/category/bottom-wears">
                 Bottom Wear
                    </Link>
                  </li>
                  
                   </ul>
                          
                 
                </div>

                <div className="footer-column">
                    <h3>Customer Services</h3>
                      <a href="#">Your Account</a>
                        <a href="#">return & Refunds</a>
                          <a href="#">Shipping Information</a>
                            <a href="#">Help Center</a>
                </div>
                <div className="footer-column">
                    <h3>Connect With Us </h3>
                      <a href="#">Instagram</a>
                        <a href="#">Facebook</a>
                          <a href="#">Twitter</a>
                            <a href="#">YouTube</a>
                             
                </div>
            </div>
            


            <div className="footer-bottom">
                <h2>Infinity Line</h2>
                <p> © 2026 Infinity Line. All rights reserved</p>
            </div>
        </footer>
    );

}

export default Footer;