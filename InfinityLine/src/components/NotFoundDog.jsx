/**
 * NotFoundDog.jsx
 * ---------------------------------------------------------------------------
 * Dog photo shown on the "Oops! Product not found" search page.
 *
 * Put the photo at:  src/assets/not-found-dog.jpg
 * (this file lives in src/components/, hence the ../assets path)
 * ---------------------------------------------------------------------------
 */

import dogImage from "../assets/not-found-dog.jpg";

function NotFoundDog({ size = 260 }) {
  return (
    <img
      className="search-notfound-photo"
      src={dogImage}
      alt="product not found"
      style={{ width: size, maxWidth: "70%" }}
    />
  );
}

export default NotFoundDog;