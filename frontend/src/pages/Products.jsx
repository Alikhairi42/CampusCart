import React from 'react';
import { Link } from 'react-router-dom';

function Products() {
  return (
    <div className="min-h-screen bg-slate-50 p-10 font-sans">
      <div className="max-w-7xl mx-auto">
        <Link to="/" className="text-indigo-600 hover:text-indigo-800 font-semibold mb-8 inline-block">
          &larr; Back to Home
        </Link>
        <h1 className="text-4xl font-bold text-slate-800">Products Page</h1>
        <p className="mt-4 text-slate-600">This is an empty page ready for your code.</p>
      </div>
    </div>
  );
}

export default Products;
