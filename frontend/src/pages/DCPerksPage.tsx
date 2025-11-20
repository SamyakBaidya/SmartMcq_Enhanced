import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import {
  Gift,
  Calendar,
  MapPin,
  ExternalLink,
  Filter,
  AlertCircle,
  Sparkles,
  PartyPopper,
  Percent,
  TrendingUp,
} from 'lucide-react';
import type { DcPerk } from '@shared/types';
import { format, isBefore, isAfter } from 'date-fns';
import { clsx } from 'clsx';

export default function DCPerksPage() {
  const [perks, setPerks] = useState<DcPerk[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    type: '',
    upcoming: false,
  });

  useEffect(() => {
    loadPerks();
  }, [filters]);

  const loadPerks = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api.getPerks({
        type: filters.type || undefined,
        upcoming: filters.upcoming || undefined,
      });
      setPerks(data);
    } catch (err) {
      setError('Failed to load perks');
    } finally {
      setLoading(false);
    }
  };

  const getPerkIcon = (type: string) => {
    switch (type) {
      case 'event':
        return Calendar;
      case 'freebie':
        return Gift;
      case 'discount':
        return Percent;
      case 'party':
        return PartyPopper;
      default:
        return Sparkles;
    }
  };

  const getPerkColor = (type: string) => {
    switch (type) {
      case 'event':
        return 'bg-blue-100 text-blue-700';
      case 'freebie':
        return 'bg-green-100 text-green-700';
      case 'discount':
        return 'bg-yellow-100 text-yellow-700';
      case 'party':
        return 'bg-purple-100 text-purple-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const isUpcoming = (perk: DcPerk) => {
    if (!perk.dateStart) return false;
    return isAfter(new Date(perk.dateStart), new Date());
  };

  const isActive = (perk: DcPerk) => {
    if (!perk.dateStart || !perk.dateEnd) return perk.isActive;
    const now = new Date();
    return (
      isAfter(now, new Date(perk.dateStart)) &&
      isBefore(now, new Date(perk.dateEnd)) &&
      perk.isActive
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading perks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-lg p-8 text-white">
        <div className="flex items-center gap-4 mb-4">
          <Gift className="w-12 h-12" />
          <div>
            <h1 className="text-3xl font-bold">DC Perks</h1>
            <p className="text-primary-100 text-lg mt-1">
              Exclusive benefits and rewards for the community
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Filters:</span>
          </div>

          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            className="input py-1.5 text-sm"
          >
            <option value="">All Types</option>
            <option value="event">Events</option>
            <option value="freebie">Freebies</option>
            <option value="discount">Discounts</option>
            <option value="party">Parties</option>
          </select>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.upcoming}
              onChange={(e) => setFilters({ ...filters, upcoming: e.target.checked })}
              className="rounded"
            />
            <span className="text-sm text-gray-700">Upcoming only</span>
          </label>

          {(filters.type || filters.upcoming) && (
            <button
              onClick={() => setFilters({ type: '', upcoming: false })}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {/* Perks Grid */}
      {perks.length === 0 ? (
        <div className="card text-center py-12">
          <Gift className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No perks available</h3>
          <p className="text-gray-600">Check back later for new perks and benefits!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {perks.map((perk) => {
            const Icon = getPerkIcon(perk.type);
            const colorClass = getPerkColor(perk.type);
            const upcoming = isUpcoming(perk);
            const active = isActive(perk);

            return (
              <div
                key={perk.id}
                className={clsx(
                  'card hover:shadow-md transition-shadow',
                  active && 'border-2 border-primary-300'
                )}
              >
                {perk.imageUrl && (
                  <div className="relative -m-6 mb-4 h-48 overflow-hidden rounded-t-lg">
                    <img
                      src={perk.imageUrl}
                      alt={perk.title}
                      className="w-full h-full object-cover"
                    />
                    {active && (
                      <div className="absolute top-2 right-2">
                        <span className="badge bg-green-500 text-white">Active Now</span>
                      </div>
                    )}
                    {upcoming && (
                      <div className="absolute top-2 right-2">
                        <span className="badge bg-blue-500 text-white">Upcoming</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-start gap-3 mb-4">
                  <div className={clsx('w-10 h-10 rounded-lg flex items-center justify-center', colorClass)}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">{perk.title}</h3>
                    <span className={clsx('badge', colorClass.replace('bg-', 'badge bg-'))}>
                      {perk.type}
                    </span>
                  </div>
                </div>

                <p className="text-sm text-gray-700 mb-4 line-clamp-3">{perk.description}</p>

                <div className="space-y-2 mb-4">
                  {perk.location && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin className="w-4 h-4" />
                      <span>{perk.location}</span>
                    </div>
                  )}
                  {perk.dateStart && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>
                        {format(new Date(perk.dateStart), 'MMM d, yyyy')}
                        {perk.dateEnd && ` - ${format(new Date(perk.dateEnd), 'MMM d, yyyy')}`}
                      </span>
                    </div>
                  )}
                </div>

                {perk.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {perk.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="badge-secondary text-xs">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {perk.linkUrl && (
                  <a
                    href={perk.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary w-full flex items-center justify-center gap-2"
                  >
                    Learn More
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Info Box */}
      <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <TrendingUp className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-primary-900">
            <p className="font-medium mb-1">About DC Perks</p>
            <p className="text-primary-800">
              DC Perks brings you exclusive access to events, discounts, freebies, and parties
              in the DC area. Check back regularly for new opportunities and benefits!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
