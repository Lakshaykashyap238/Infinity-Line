import { useNavigate, useParams } from "react-router-dom";
import { products } from "../data/products";
import CardRating from "./CardRating";

import "./CategoryPage.css";

function CategoryPage() {

  const { category } = useParams();
  const navigate = useNavigate();


  
  const selectedCategory = category
    ?.toLowerCase()
    .replace(/\s+/g, "-");


 
  const categoryProducts = products.filter((product) => {

    let productCategories = [];

    if (Array.isArray(product.category)) {

      productCategories = product.category;

    } else if (product.category) {

      productCategories = [product.category];

    }


  
  
    const normalizedCategories = productCategories.map(
      (item) =>
        item
          ?.toLowerCase()
          .replace(/\s+/g, "-")
    );


   
    const productGender = product.gender
      ?.toLowerCase()
      .replace(/\s+/g, "-");


    return (
      normalizedCategories.includes(selectedCategory) ||
      productGender === selectedCategory
    );

  });


  return (
    <section className="category-page">



      <div className="category-products">

        {categoryProducts.map((product) => (

          <div
            className="product-card"
            key={product.id}
            onClick={() =>
              navigate(`/product/${product.id}`)
            }
          >



            <div className="product-image">

              <img
                src={product.image}
                alt={product.name}
                className={`product-main-image product-image-${product.id}`}
              />

            </div>


         

            <div className="product-info">

              <div
                className="category-name-heading"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/product/${product.id}`);
                }}
              >
                {product.name}
              </div>


                 {renderRating()}
              <CardRating product={product} />


              {product.discount && (

                <div className="product-discount">
                  {product.discount}
                </div>

              )}

              <div className="price">

                <strong>
                  ₹{product.price.toFixed(2)}
                </strong>

                {product.oldPrice && (

                  <del>
                    ₹{product.oldPrice.toFixed(2)}
                  </del>

                )}

              </div>


            </div>

          </div>

        ))}


        {categoryProducts.length === 0 && (

          <div className="no-products">
            No products available in this category.
          </div>

        )}

      </div>


    </section>
  );
}

export default CategoryPage;