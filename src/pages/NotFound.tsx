import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="py-24 px-4 text-center text-slate-800 dark:text-white">
      <h1 className="text-2xl font-bold mb-4">Page not found</h1>
      <Link to="/practice" className="text-indigo-600 underline">Go to typing practice</Link>
    </div>
  );
}
