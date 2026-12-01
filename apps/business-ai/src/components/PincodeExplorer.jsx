import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Search, Navigation, Users, Building, TrendingUp, AlertTriangle, CheckCircle2, ArrowUpRight, Sparkles, Info } from 'lucide-react';
import { getPincodeIntelligence } from '../services/pincodeData';
import { extractMarketRadarModel } from '../utils/reportAdapter';

function LocationMapView({ coordinates, resolvedName, directCompetitors = [], indirectCompetitors = [] }) {
  const mapRef = useRef(null);
  const [mapError, setMapError] = useState(null);
  const [mapLoading, setMapLoading] = useState(false);
  const browserKey = import.meta.env?.VITE_GOOGLE_MAPS_API_KEY || import.meta.env?.VITE_GOOGLE_MAPS_BROWSER_KEY;

  useEffect(() => {
    if (!browserKey || !coordinates?.lat || !coordinates?.lng) return;
    let cancelled = false;

    const prevAuthFailure = window.gm_authFailure;
    window.gm_authFailure = () => {
      if (!cancelled) {
        setMapLoading(false);
        setMapError('Interactive Google Map unavailable (Google Cloud Billing not enabled or key restricted). Competitor data and coordinates remain active.');
      }
      if (typeof prevAuthFailure === 'function') prevAuthFailure();
    };

    const initMap = () => {
      if (cancelled || !mapRef.current || !window.google?.maps) return;
      try {
        setMapLoading(false);
        const center = { lat: Number(coordinates.lat), lng: Number(coordinates.lng) };
        const map = new window.google.maps.Map(mapRef.current, {
          center,
          zoom: 14,
          mapTypeControl: false,
          streetViewControl: false
        });
        new window.google.maps.Marker({
          position: center,
          map,
          title: resolvedName || 'Target Location'
        });
        directCompetitors.forEach((c) => {
          if (c.coordinates?.lat && c.coordinates?.lng) {
            new window.google.maps.Marker({
              position: { lat: Number(c.coordinates.lat), lng: Number(c.coordinates.lng) },
              map,
              title: `Direct: ${c.name}`,
              icon: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png'
            });
          }
        });
        indirectCompetitors.forEach((c) => {
          if (c.coordinates?.lat && c.coordinates?.lng) {
            new window.google.maps.Marker({
              position: { lat: Number(c.coordinates.lat), lng: Number(c.coordinates.lng) },
              map,
              title: `Indirect: ${c.name}`,
              icon: 'http://maps.google.com/mapfiles/ms/icons/yellow-dot.png'
            });
          }
        });
      } catch (err) {
        setMapLoading(false);
        setMapError(err?.message || 'Unable to initialize Google Map.');
      }
    };

    if (window.google?.maps) {
      initMap();
      return () => { cancelled = true; };
    }

    setMapLoading(true);
    const scriptId = 'businessai-gmaps-js';
    let script = document.getElementById(scriptId);
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(browserKey)}`;
      script.async = true;
      script.defer = true;
      script.onerror = () => {
        if (!cancelled) {
          setMapLoading(false);
          setMapError('Failed to load Google Maps JavaScript API.');
        }
      };
      script.onload = initMap;
      document.head.appendChild(script);
    } else {
      script.addEventListener('load', initMap);
    }

    return () => {
      cancelled = true;
      window.gm_authFailure = prevAuthFailure;
      script?.removeEventListener('load', initMap);
    };
  }, [browserKey, coordinates, resolvedName, directCompetitors, indirectCompetitors]);

  if (!coordinates?.lat || !coordinates?.lng) {
    return (
      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
        Map unavailable: verified coordinates were not resolved for this location.
      </div>
    );
  }

  if (!browserKey) {
    return (
      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
        Interactive map disabled: configure <code className="font-mono">VITE_GOOGLE_MAPS_API_KEY</code> (HTTP-referrer restricted) to render Google Maps. Coordinates: {coordinates.lat.toFixed(4)}, {coordinates.lng.toFixed(4)}.
      </div>
    );
  }

  if (mapError) {
    return (
      <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
        Map error: {mapError}
      </div>
    );
  }

  return (
    <div className="relative w-full h-[360px] xl:h-[400px] flex-1 min-h-[340px] rounded-xl border border-[#bbf7d0] dark:border-slate-800 overflow-hidden bg-slate-100 dark:bg-slate-900">
      {mapLoading && (
        <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-[#047857] bg-[#f0fdf4]/80 z-10">
          Loading Google Map...
        </div>
      )}
      <div
        ref={mapRef}
        className="w-full h-full"
        aria-label={`Map of ${resolvedName}`}
      />
    </div>
  );
}

const POPULAR_PINS = [
  { pin: '411038', name: 'Kothrud, Pune' },
  { pin: '411057', name: 'Hinjawadi, Pune' },
  { pin: '560034', name: 'Koramangala, Bangalore' },
  { pin: '400050', name: 'Bandra, Mumbai' },
  { pin: '110001', name: 'Connaught Place, Delhi' },
  { pin: '500081', name: 'HITEC City, Hyderabad' },
];

export default function PincodeExplorer({ result = null, defaultPincode = "411038", onSelectPincode }) {
  const radar = result ? extractMarketRadarModel(result) : null;
  const [pinInput, setPinInput] = useState(radar?.pincode || defaultPincode);
  const [manualData, setManualData] = useState(() => (result ? null : getPincodeIntelligence(defaultPincode)));

  const handleSearch = (p) => {
    const targetPin = p || pinInput;
    const pinResult = getPincodeIntelligence(targetPin);
    if (pinResult) {
      setManualData(pinResult);
      if (onSelectPincode) onSelectPincode(pinResult);
    }
  };

  const handleChipClick = (p) => {
    setPinInput(p);
    handleSearch(p);
  };

  // When unified backend result is present (and user hasn't explicitly overridden via manual pin search),
  // render the exact backend Phase 4 Location & Market Intelligence.
  const showBackendRadar = Boolean(radar && !manualData);

  return (
    <section className="bg-[#f0fdf4] dark:bg-[#0b1329] p-6 sm:p-7 rounded-2xl border border-[#bbf7d0] dark:border-slate-800 space-y-6 text-left transition-colors duration-200">
      
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#047857] flex items-center justify-center text-white shrink-0">
            <Navigation size={19} color="#ffffff" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#065f46] dark:text-emerald-400 block">Local Market Intelligence</span>
            <h2 className="text-xl font-extrabold text-[#061c16] dark:text-white leading-tight">Pincode Footfall &amp; Competitor Radar</h2>
            <p className="text-sm text-[#334155] dark:text-slate-400 font-normal mt-0.5">Evaluate competitor density, demand proxies, and geographical context</p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-48">
            <MapPin size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#047857] pointer-events-none" />
            <input
              type="text"
              maxLength={6}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
              placeholder="Enter 6-Digit PIN"
              className="w-full h-11 pl-9 pr-3 rounded-2xl bg-white dark:bg-slate-950 border border-[#bbf7d0] dark:border-slate-700 text-[#061c16] dark:text-white text-xs font-black focus:border-[#047857] outline-none shadow-xs font-mono"
            />
          </div>
          <button
            onClick={() => handleSearch()}
            style={{ backgroundColor: '#047857', color: '#ffffff' }}
            className="h-11 px-5 rounded-2xl bg-[#047857] hover:bg-[#065f46] text-white text-xs font-black flex items-center gap-1.5 transition cursor-pointer shadow-md shadow-[#047857]/20 border-0 shrink-0"
          >
            <Search size={14} color="#ffffff" />
            <span>Scan Area</span>
          </button>
        </div>
      </div>

      {/* Popular Pincode Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
        <span className="text-[10px] font-black uppercase text-slate-500 shrink-0">Popular Hubs:</span>
        {POPULAR_PINS.map((item) => (
          <button
            key={item.pin}
            onClick={() => handleChipClick(item.pin)}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer shrink-0 border-0 ${
              pinInput === item.pin
                ? 'bg-[#047857] text-white shadow-xs'
                : 'bg-white hover:bg-slate-100 dark:bg-slate-900 text-[#061c16] dark:text-slate-200'
            }`}
          >
            {item.name} ({item.pin})
          </button>
        ))}
      </div>

      {/* Backend Phase 4 Market & Location Intelligence */}
      {showBackendRadar && (
        <div className="space-y-6 pt-2">
          {/* Location & Provenance Banner */}
          <div className="bg-white dark:bg-slate-900/80 border border-[#bbf7d0] dark:border-slate-800 p-4 sm:p-5 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-xs">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-black text-[#061c16] dark:text-white">{radar.resolvedName}</h3>
                {radar.pincode && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#dcfce7] dark:bg-emerald-500/20 text-[#065f46] dark:text-emerald-300 text-[10px] font-black uppercase">
                    PIN: {radar.pincode}
                  </span>
                )}
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-black uppercase">
                  Source: {radar.competitorProvenance}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-[#047857] dark:text-emerald-300 text-[10px] font-black uppercase">
                  Quality: {radar.dataQuality}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">
                {radar.radiusKm ? `Analytical Radius: ${radar.radiusKm} km` : 'City-level analysis'}
                {radar.coordinates ? ` • Coordinates: ${radar.coordinates.lat.toFixed(4)}, ${radar.coordinates.lng.toFixed(4)}` : ' • Coordinates: Unavailable'}
              </p>
            </div>
            {manualData === null && radar && (
              <span className="text-[11px] font-bold text-[#047857] dark:text-emerald-400">
                Status: {radar.resolutionStatus}
              </span>
            )}
          </div>

          {/* Core Market Metrics Strip (Unified De-boxed Bar) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white dark:bg-slate-900/80 border border-[#bbf7d0] dark:border-slate-800 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-[#bbf7d0]/70 dark:divide-slate-800">
            <div className="p-4 sm:p-5 space-y-1.5 text-left">
              <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wide">
                <span>Direct Competitors</span>
                <AlertTriangle size={15} className="text-rose-500" />
              </div>
              <div className="text-2xl font-extrabold text-[#061c16] dark:text-white font-mono">
                {radar.competitorProvenance === 'Live API Data' ? radar.directCount : 'N/A'}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-normal">
                {radar.competitorProvenance === 'Live API Data'
                  ? `${radar.indirectCount} indirect • ${radar.excludedIrrelevantCount} irrelevant excluded`
                  : 'Live competitor scan unavailable (Fallback)'}
              </p>
            </div>

            <div className="p-4 sm:p-5 space-y-1.5 text-left">
              <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wide">
                <span>Competition Intensity</span>
                <Building size={15} className="text-teal-600" />
              </div>
              <div className="text-xl font-extrabold text-[#061c16] dark:text-white">
                {radar.competitionIntensity}
              </div>
              <p className="text-xs text-slate-500 font-normal">
                {radar.densityPerKm2 != null ? `Density: ${radar.densityPerKm2} / km²` : 'Density requires live API data'}
              </p>
            </div>

            <div className="p-4 sm:p-5 space-y-1.5 text-left">
              <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wide">
                <span>Demand Proxy</span>
                <TrendingUp size={15} className="text-[#047857]" />
              </div>
              <div className="text-base font-extrabold text-[#061c16] dark:text-white">
                {radar.anchorsObserved.length > 0
                  ? `${radar.anchorsObserved.length} Commercial Anchors`
                  : 'Proxy Indicators Only'}
              </div>
              <p className="text-xs text-slate-500 font-normal">
                {radar.demandProvenance} — not measured pedestrian footfall
              </p>
            </div>

            <div className="p-4 sm:p-5 space-y-1.5 text-left">
              <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wide">
                <span>Distance Spread</span>
                <Users size={15} className="text-amber-500" />
              </div>
              <div className="text-sm font-bold text-[#061c16] dark:text-white leading-snug">
                {radar.competitorProvenance === 'Live API Data' && radar.distanceDistribution
                  ? `≤1km: ${radar.distanceDistribution.within_1km} • 1–3km: ${radar.distanceDistribution.within_3km} • >3km: ${radar.distanceDistribution.beyond_3km}`
                  : 'Insufficient spatial data'}
              </div>
              <p className="text-xs text-slate-500 font-normal">Relevant competitor distribution</p>
            </div>
          </div>

          {/* Unified 3-Column Market Intelligence Grid (Map ~43% | Competitors ~27% | Demand Proxies ~30%) */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1.1fr)] gap-5 items-stretch text-left">
            {/* Column 1: Location & Competitor Map */}
            <div className="md:col-span-2 xl:col-span-1 bg-white dark:bg-slate-900/80 border border-[#bbf7d0] dark:border-slate-800 p-5 rounded-xl flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <span className="text-xs font-bold text-[#047857] dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5 whitespace-nowrap">
                  <MapPin size={15} className="shrink-0" /> Location &amp; Competitor Map
                </span>
                {radar.coordinates && (
                  <span className="text-xs font-medium text-slate-500 whitespace-nowrap tabular-nums">
                    {radar.coordinates.lat.toFixed(3)}, {radar.coordinates.lng.toFixed(3)}
                  </span>
                )}
              </div>
              <LocationMapView
                coordinates={radar.coordinates}
                resolvedName={radar.resolvedName}
                directCompetitors={radar.directCompetitors}
                indirectCompetitors={radar.indirectCompetitors}
              />
            </div>

            {/* Column 2: Observed Competitors */}
            <div className="bg-white dark:bg-slate-900/80 border border-[#bbf7d0] dark:border-slate-800 p-5 rounded-xl flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <span className="text-xs font-bold text-[#047857] dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5 whitespace-nowrap">
                  <Sparkles size={15} className="shrink-0" /> Observed Competitors
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#f0fdf4] dark:bg-emerald-950/40 border border-[#bbf7d0] dark:border-emerald-800 text-xs font-semibold text-[#065f46] dark:text-emerald-300 whitespace-nowrap shrink-0">
                  {radar.competitorProvenance}
                </span>
              </div>

              {radar.directCompetitors.length > 0 ? (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 flex-1">
                  {radar.directCompetitors.slice(0, 5).map((comp, idx) => (
                    <div key={comp.place_id || idx} className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3 text-sm text-[#061c16] dark:text-slate-200">
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold truncate">{comp.name}</div>
                        <div className="text-xs text-slate-500 truncate mt-0.5">
                          {comp.category}{comp.distance_km != null ? ` • ${comp.distance_km} km` : ''}
                        </div>
                      </div>
                      {comp.rating != null && (
                        <span className="text-xs font-bold text-[#047857] dark:text-emerald-400 shrink-0 text-right tabular-nums whitespace-nowrap">
                          ★ {comp.rating} ({comp.review_count ?? 0})
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-600 dark:text-slate-400 font-normal py-2 leading-relaxed flex-1">
                  {radar.suitabilitySummary || 'No live competitor records available. Configure a Google Places API key for live nearby competitor mapping.'}
                </p>
              )}

              {radar.competitiveGaps.length > 0 && (
                <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1.5 pt-3 border-t border-slate-100 dark:border-slate-800 list-disc pl-4 leading-relaxed">
                  {radar.competitiveGaps.map((g, i) => <li key={i}>{g}</li>)}
                </ul>
              )}
            </div>

            {/* Column 3: Demand Proxies */}
            <div className="bg-white dark:bg-slate-900/80 border border-[#bbf7d0] dark:border-slate-800 p-5 rounded-xl flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <span className="text-xs font-bold text-[#047857] dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5 whitespace-nowrap">
                  <CheckCircle2 size={15} className="shrink-0" /> Demand Proxies
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#f0fdf4] dark:bg-emerald-950/40 border border-[#bbf7d0] dark:border-emerald-800 text-xs font-semibold text-[#065f46] dark:text-emerald-300 whitespace-nowrap shrink-0">
                  {radar.demandProvenance}
                </span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 flex-1">
                {radar.demandIndicators.map((ind, idx) => (
                  <div key={idx} className="py-3 first:pt-1 last:pb-1 space-y-1.5">
                    <div className="flex items-start justify-between gap-2.5">
                      <span className="text-sm font-semibold text-[#061c16] dark:text-white leading-snug">{ind.indicator}</span>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-900/40 border border-[#bbf7d0] dark:border-emerald-800 text-[#065f46] dark:text-emerald-300 shrink-0 whitespace-nowrap">
                        {ind.provenance || 'Estimated'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      <strong className="font-semibold text-slate-700 dark:text-slate-300">{ind.value}</strong> — {ind.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {radar.limitations.length > 0 && (
            <div className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 pt-1">
              <Info size={15} className="text-[#047857] shrink-0 mt-0.5" />
              <span>{radar.limitations[radar.limitations.length - 1]}</span>
            </div>
          )}
        </div>
      )}

      {/* Manual Pincode Explorer View (when no backend result or user searched a pincode manually) */}
      {!showBackendRadar && manualData && (
        <div className="space-y-6 pt-2">
          
          {/* Locality Banner */}
          <div className="bg-white dark:bg-slate-900/80 border border-[#bbf7d0] dark:border-slate-800 p-4 sm:p-5 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-xs">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-[#061c16] dark:text-white">{manualData.locality}</h3>
                <span className="px-2.5 py-0.5 rounded-full bg-[#dcfce7] dark:bg-emerald-500/20 text-[#065f46] dark:text-emerald-300 text-[10px] font-black uppercase">
                  PIN: {manualData.pincode}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                {manualData.city}, {manualData.state} • Median Household Spend: <strong className="text-[#047857] dark:text-emerald-400">{manualData.avgMonthlyHouseholdSpend}/mo</strong>
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-bold text-slate-500">Commercial Rent:</span>
              <span className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#061c16] dark:text-white font-mono text-xs font-black">
                {manualData.commercialRentRangePerSqFt}
              </span>
            </div>
          </div>

          {/* Core Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Footfall Score */}
            <div className="bg-white dark:bg-slate-900/80 border border-[#bbf7d0] dark:border-slate-800 p-4 rounded-2xl shadow-xs space-y-2 text-left">
              <div className="flex justify-between items-center text-xs font-black text-slate-500 uppercase">
                <span>Footfall Index</span>
                <TrendingUp size={15} className="text-[#047857]" />
              </div>
              <div className="text-2xl font-black text-[#047857] dark:text-emerald-400 font-mono">
                {manualData.footfallScore} / 100
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">{manualData.footfallLevel}</p>
            </div>

            {/* Split */}
            <div className="bg-white dark:bg-slate-900/80 border border-[#bbf7d0] dark:border-slate-800 p-4 rounded-2xl shadow-xs space-y-2 text-left">
              <div className="flex justify-between items-center text-xs font-black text-slate-500 uppercase">
                <span>Density Split</span>
                <Building size={15} className="text-teal-600" />
              </div>
              <div className="text-sm font-black text-[#061c16] dark:text-white">
                {manualData.commercialSplit}% Commercial • {manualData.residentialSplit}% Residential
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                <div style={{ width: `${manualData.commercialSplit}%` }} className="bg-[#047857]" />
                <div style={{ width: `${manualData.residentialSplit}%` }} className="bg-teal-400" />
              </div>
            </div>

            {/* Income Bracket */}
            <div className="bg-white dark:bg-slate-900/80 border border-[#bbf7d0] dark:border-slate-800 p-4 rounded-2xl shadow-xs space-y-2 text-left">
              <div className="flex justify-between items-center text-xs font-black text-slate-500 uppercase">
                <span>Income Tier</span>
                <Users size={15} className="text-amber-500" />
              </div>
              <div className="text-sm font-black text-[#061c16] dark:text-white leading-tight">
                {manualData.medianIncomeTier}
              </div>
              <p className="text-[11px] text-slate-500 font-medium">Target: {manualData.targetConsumerAgeBracket}</p>
            </div>

            {/* Competitor Density */}
            <div className="bg-white dark:bg-slate-900/80 border border-[#bbf7d0] dark:border-slate-800 p-4 rounded-2xl shadow-xs space-y-2 text-left">
              <div className="flex justify-between items-center text-xs font-black text-slate-500 uppercase">
                <span>Competitor Density</span>
                <AlertTriangle size={15} className="text-rose-500" />
              </div>
              <div className="text-lg font-black text-[#061c16] dark:text-white">
                {manualData.competitorDensityPerKm2}
              </div>
              <p className="text-[11px] text-slate-500 font-medium">Estimated pincode reference</p>
            </div>

          </div>

          {/* Underserved Gaps & Best Fit Businesses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            
            {/* Top Underserved Retail / Service Gaps */}
            <div className="bg-white dark:bg-slate-900/80 border border-[#bbf7d0] dark:border-slate-800 p-5 rounded-2xl shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-xs font-black text-amber-700 dark:text-amber-400 uppercase tracking-wider">
                <Sparkles size={15} /> Top 3 Underserved Gaps in {manualData.locality}
              </div>
              <div className="space-y-2">
                {manualData.topUnderservedGaps.map((gap, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-[#061c16] dark:text-slate-200 font-bold bg-[#f0fdf4] dark:bg-slate-800/60 p-2.5 rounded-xl border border-[#bbf7d0]/60">
                    <span className="w-5 h-5 rounded-full bg-amber-500/10 text-amber-600 font-black text-[10px] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span>{gap}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Business Formats */}
            <div className="bg-white dark:bg-slate-900/80 border border-[#bbf7d0] dark:border-slate-800 p-5 rounded-2xl shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-xs font-black text-[#047857] dark:text-emerald-400 uppercase tracking-wider">
                <CheckCircle2 size={15} /> High-Viability Business Formats
              </div>
              <div className="grid grid-cols-2 gap-2">
                {manualData.bestFitBusinesses.map((biz, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-black text-[#061c16] dark:text-white flex items-center gap-1.5">
                    <ArrowUpRight size={13} className="text-[#047857] shrink-0" />
                    <span className="truncate">{biz}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

    </section>
  );
}
