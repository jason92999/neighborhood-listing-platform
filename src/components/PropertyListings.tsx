'use client';

import { useEffect, useState } from 'react';
import PropertyCard from './PropertyCard';
import { Property } from '../types/property';

export default function PropertyListings() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [maxPrice, setMaxPrice] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchProperties() {
      try {
        const response = await fetch('/api/properties');

        if (!response.ok) {
          throw new Error('Failed to load properties.');
        }

        const data: Property[] = await response.json();
        setProperties(data);
      } catch {
        setError('Unable to load properties. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    fetchProperties();
  }, []);

  const filteredProperties = properties.filter((property) => {
    return maxPrice === '' || property.price <= Number(maxPrice);
  });

  if (loading) {
    return <p className="text-gray-600">Loading properties...</p>;
  }

  if (error) {
    return <p role="alert" className="text-red-600">{error}</p>;
  }

  return (
    <section aria-label="Property Listings">
      <div className="bg-gray-50 p-4 rounded-lg border mb-6">
        <label
          htmlFor="max-price"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Maximum Price
        </label>

        <div className="flex flex-col sm:flex-row gap-3">
          <select
            id="max-price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full border p-2 rounded bg-white"
          >
            <option value="">Any Price</option>
            <option value="1000000">$1,000,000</option>
            <option value="1250000">$1,250,000</option>
            <option value="1500000">$1,500,000</option>
            <option value="2000000">$2,000,000</option>
          </select>

          <button
            type="button"
            onClick={() => setMaxPrice('')}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Clear Filters
          </button>
        </div>
      </div>

      <p className="text-sm text-gray-600 mb-4">
        Showing {filteredProperties.length} of {properties.length} properties
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProperties.map((property) => (
          <PropertyCard key={property.id} property={property} />
        ))}
      </div>

      {filteredProperties.length === 0 && (
        <p className="text-gray-600">No properties match your filter.</p>
      )}
    </section>
  );
}