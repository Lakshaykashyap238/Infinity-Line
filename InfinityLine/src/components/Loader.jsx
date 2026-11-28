
import "./Loader.css";

function Loader({ className = "" }) {
    return (
        <div className={`loader-container ${className}`}>
            <div className="loader-spinner"></div>
        </div>
    );
}

export default Loader;
