import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, Search } from "lucide-react";
import { usePageTitle } from "../hooks/usePageTitle";
import Button from "../components/ui/Button";

const NotFound = () => {
  usePageTitle("Page Not Found");

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-4 text-center">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
        <p className="text-8xl font-extrabold text-brand-600/20 dark:text-brand-400/20">404</p>
        <h1 className="mt-2 text-2xl font-bold">Page not found</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500 dark:text-gray-400">
          The page you're looking for doesn't exist or may have been moved.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/">
            <Button variant="primary" icon={Home}>
              Go Home
            </Button>
          </Link>
          <Link to="/rooms">
            <Button variant="outline" icon={Search}>
              Browse Rooms
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default NotFound;
