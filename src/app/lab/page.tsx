'use client';

import { useEffect, useState } from 'react';
import PropertyCard from '@/components/PropertyCard';
import { Property } from '@/types/property';

export default function LabPage() {
  const [properties, setProperties] = useState<Property[]>([]);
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
        setError('Unable to load properties.');
      } finally {
        setLoading(false);
      }
    }

    fetchProperties();
  }, []);

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6 text-gray-900">
        Property Listings
      </h1>

      <section aria-label="Property Listings">
        <h2 className="sr-only">Properties</h2>

        {loading && <p>Loading properties...</p>}

        {error && <p role="alert">{error}</p>}

        {!loading && !error && properties.length === 0 && (
          <p>No properties available.</p>
        )}

        {!loading && !error && properties.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}