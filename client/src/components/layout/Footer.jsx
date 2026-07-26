import { Link } from "react-router-dom";
import { BookOpen, Github, Mail } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t border-gray-100 dark:border-gray-800 mt-24">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <Link to="/" className="flex items-center gap-2 text-base font-bold">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600 text-white">
              <BookOpen className="h-4 w-4" />
            </span>
            StudyNook
          </Link>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Built for focused minds. &copy; {new Date().getFullYear()} StudyNook. All rights reserved.
          </p>
          <div className="flex items-center gap-3 text-gray-400">
            <a href="#" aria-label="GitHub" className="hover:text-gray-700 dark:hover:text-gray-200">
              <Github className="h-4.5 w-4.5" />
            </a>
            <a href="#" aria-label="Email" className="hover:text-gray-700 dark:hover:text-gray-200">
              <Mail className="h-4.5 w-4.5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
