import { Link, useLocation } from "react-router-dom";
import { categories } from "../data/categories";
import "./Categories.css";

function Categories() {
  const location = useLocation();

  return (
    <div className="categories">
      {categories.map((item) => (
        <Link
          key={item.route}
          to={item.route}
          className={
            location.pathname.toLowerCase() === item.route.toLowerCase()
              ? "active"
              : ""
          }
        >
          {item.name}
        </Link>
      ))}
    </div>
  );
}

export default Categories;