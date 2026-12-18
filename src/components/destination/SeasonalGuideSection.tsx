import React from "react";
import {
  Sun,
  CloudRain,
  Snowflake,
  AlertTriangle,
  Sparkles,
  Waves,
  Flame,
  CheckCircle2,
  Calendar,
} from "lucide-react";
import { Badge } from "../ui/badge";
import { SEASONAL_GUIDE_DATA } from "@/lib/data/destination-data";
import type { DestinationType } from "@/lib/types";

interface SeasonalGuideSectionProps {
  destinationId: DestinationType;
}

export function SeasonalGuideSection({
  destinationId,
}: SeasonalGuideSectionProps) {
  const isVaranasi = destinationId === "VARANASI";
  const seasonList = isVaranasi
    ? SEASONAL_GUIDE_DATA.VARANASI
    : SEASONAL_GUIDE_DATA.MIRZAPUR;

  const getSeasonIcon = (name: string) => {
    if (name.toLowerCase().includes("winter")) {
      return <Snowflake className="w-5 h-5 text-sky-600" />;
    }
    if (name.toLowerCase().includes("summer")) {
      return <Sun className="w-5 h-5 text-amber-500" />;
    }
    return <CloudRain className="w-5 h-5 text-blue-600" />;
  };

  return (
    <section id="seasonal-guide" className="py-16 bg-white border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 text-stone-800 text-xs font-bold border border-stone-200">
            <Calendar className="w-3.5 h-3.5 text-amber-600" />
            <span>Seasonal Travel Guide & Safety Protocols</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-black text-stone-900 font-serif tracking-tight">
            When to Visit {isVaranasi ? "Varanasi" : "Mirzapur"} & What to Expect
          </h2>

          <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
            {isVaranasi
              ? "From Dev Deepawali's 10 lakh earthen lamps to misty dawn boat rides and summer aarti breezes."
              : "From thundering post-monsoon waterfalls to crisp winter fort explorations and holy Navratri Melas."}
          </p>
        </div>

        {/* 3 Season Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {seasonList.map((season, idx) => (
            <div
              key={idx}
              className="rounded-3xl border border-stone-200/90 bg-stone-50/70 p-6 flex flex-col justify-between space-y-4 hover:bg-amber-50/30 hover:border-amber-300 transition-all shadow-2xs"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="p-2.5 rounded-xl bg-white border border-stone-200 shadow-2xs">
                    {getSeasonIcon(season.seasonName)}
                  </div>
                  <Badge variant="default" className="text-[11px] font-bold">
                    {season.months}
                  </Badge>
                </div>

                <div>
                  <h3 className="text-lg font-bold font-serif text-stone-900">
                    {season.seasonName}
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed mt-1">
                    {season.climateOverview}
                  </p>
                </div>

                <div className="pt-2">
                  <h4 className="text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                    Recommended Experiences:
                  </h4>
                  <ul className="space-y-1.5 text-xs text-stone-700">
                    {season.recommendedExperiences.map((exp, eIdx) => (
                      <li key={eIdx} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="leading-tight">{exp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {season.safetyAdvisory && (
                <div className="p-3 rounded-xl bg-amber-100/70 border border-amber-200/80 text-[11px] text-amber-950 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>
                    <strong>Advisory:</strong> {season.safetyAdvisory}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Deep Dive Safety & Timing Master Box */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-stone-900 via-amber-950 to-stone-900 text-white shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold font-serif text-amber-100 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                {isVaranasi
                  ? "Crucial Varanasi Timings & Ritual Protocols"
                  : "Mirzapur Waterfall Safety & Monsoon Guidelines"}
              </h3>
              <p className="text-xs text-stone-300 mt-1">
                Official local ground advisory compiled with district administration directives.
              </p>
            </div>
          </div>

          {isVaranasi ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-stone-300">
              <div className="space-y-2 p-4 rounded-2xl bg-white/5 border border-white/10">
                <div className="flex items-center gap-2 text-amber-300 font-bold text-sm font-serif">
                  <Flame className="w-4 h-4" />
                  Dashashwamedh Ganga Aarti
                </div>
                <p className="leading-relaxed">
                  <strong>Timings:</strong> Begins at <strong>6:45 PM – 7:15 PM</strong> in Summer (April–Sept) and <strong>5:45 PM – 6:30 PM</strong> in Winter (Oct–March).
                </p>
                <p className="text-stone-400 leading-relaxed">
                  <strong>Pro Tip:</strong> Reach the ghat steps by 05:00 PM for front step seating, or book a private bajra boat for uninterrupted water-level views.
                </p>
              </div>

              <div className="space-y-2 p-4 rounded-2xl bg-white/5 border border-white/10">
                <div className="flex items-center gap-2 text-sky-300 font-bold text-sm font-serif">
                  <Waves className="w-4 h-4" />
                  Dawn Sunrise Rowing Boat
                </div>
                <p className="leading-relaxed">
                  <strong>Timings:</strong> Boarding at Assi Ghat between <strong>05:15 AM – 05:45 AM</strong> to catch the first sunbeams over the opposite riverbank.
                </p>
                <p className="text-stone-400 leading-relaxed">
                  <strong>Safety Protocol:</strong> Verified boats carry certified orange life jackets. Avoid unregulated motorized speedboats in inner ghat zones.
                </p>
              </div>

              <div className="space-y-2 p-4 rounded-2xl bg-white/5 border border-white/10">
                <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm font-serif">
                  <Sparkles className="w-4 h-4" />
                  Temple Festival Seasons
                </div>
                <p className="leading-relaxed">
                  <strong>Dev Deepawali:</strong> Kartik Poornima (Nov) features 10 lakh lit oil lamps across 84 ghats.
                </p>
                <p className="text-stone-400 leading-relaxed">
                  <strong>Mahashivratri:</strong> Massive 24-hour celebration with Shiva Baraat procession and night-long darshan at Kashi Vishwanath.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-stone-300">
              <div className="space-y-2 p-4 rounded-2xl bg-white/5 border border-white/10">
                <div className="flex items-center gap-2 text-blue-300 font-bold text-sm font-serif">
                  <Waves className="w-4 h-4" />
                  Peak Waterfall Flow Season
                </div>
                <p className="leading-relaxed">
                  <strong>July to November:</strong> Lakhaniya Dari, Wyndham, Tanda, and Sirsi Falls flow with thunderous volume and verdant forest scenery.
                </p>
                <p className="text-stone-400 leading-relaxed">
                  <strong>Dry Period:</strong> March to June waterfalls reduce to trickles; focus on Vindhyachal pilgrimage and Chunar Fort during these months.
                </p>
              </div>

              <div className="space-y-2 p-4 rounded-2xl bg-white/5 border border-white/10">
                <div className="flex items-center gap-2 text-amber-300 font-bold text-sm font-serif">
                  <AlertTriangle className="w-4 h-4" />
                  Canyon Trekking & Flash Flow Safety
                </div>
                <p className="leading-relaxed">
                  <strong>Lakhaniya Dari Caution:</strong> Never trek alone. Stay on designated stone trails. Avoid standing directly beneath heavy waterfalls during active cloudbursts.
                </p>
                <p className="text-stone-400 leading-relaxed">
                  <strong>Footwear:</strong> Mandatory high-grip rubber-soled trekking sandals or running shoes. Wet algae on river boulders is slippery.
                </p>
              </div>

              <div className="space-y-2 p-4 rounded-2xl bg-white/5 border border-white/10">
                <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm font-serif">
                  <Flame className="w-4 h-4" />
                  Navratri Melas at Vindhyachal
                </div>
                <p className="leading-relaxed">
                  <strong>Chaitra & Ashwin Navratri:</strong> Millions of Shakti devotees gather for the 9-day Mela at Maa Vindhyavasini, Ashtabhuja, and Kali Khoh.
                </p>
                <p className="text-stone-400 leading-relaxed">
                  <strong>Travel Advice:</strong> Book hotel rooms 3 to 4 weeks in advance during Navratri periods; ropeway lines can experience waiting times.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
