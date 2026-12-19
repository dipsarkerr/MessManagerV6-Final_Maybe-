// pages/NotFound/NotFound.jsx - shown for an address that does not exist
import { Link } from "react-router-dom";

const NotFound = () => (
  <main className="grid min-h-screen place-content-center gap-4 p-4 text-center">
    <h1>Page not found</h1>
    <Link to="/" className="btn btn-primary">Back to home</Link>
  </main>
);

export default NotFound;
